import os

from django.db.models import Count, ProtectedError, Q
from django.http import FileResponse, Http404, HttpResponseForbidden
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from accounts.permissions import IsAdminOrEditor, IsAdminOrHR

from .models import Application, Enquiry, Vacancy
from .serializers import ApplicationSerializer, EnquirySerializer, VacancySerializer

ALLOWED_CV_ROLES = {'admin', 'hr'}


def download_cv(request, application_id):
    """Stream a private CV file only to authenticated admin, hr, or superusers."""
    user = request.user
    if not user.is_authenticated:
        return HttpResponseForbidden('Authentication required.')
    if not (user.is_superuser or getattr(user, 'role', None) in ALLOWED_CV_ROLES):
        return HttpResponseForbidden('You do not have permission to download CVs.')

    application = get_object_or_404(Application, pk=application_id)
    if not application.cv_file:
        raise Http404('CV file not found.')

    try:
        file_handle = application.cv_file.open('rb')
    except FileNotFoundError as exc:
        raise Http404('CV file not found on storage.') from exc

    filename = os.path.basename(application.cv_file.name)
    return FileResponse(file_handle, as_attachment=True, filename=filename)


def _vacancies_queryset():
    return (
        Vacancy.objects.select_related('created_by')
        .annotate(applicant_count=Count('applications'))
        .order_by('-created_at')
    )


class AdminVacancyListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminOrHR]
    serializer_class = VacancySerializer

    def get_queryset(self):
        return _vacancies_queryset()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class AdminVacancyDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOrHR]
    serializer_class = VacancySerializer

    def get_queryset(self):
        return _vacancies_queryset()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            self.perform_destroy(instance)
        except ProtectedError:
            return Response(
                {
                    'detail': (
                        'Cannot delete this vacancy because it has existing '
                        'applications. Set its status to Closed instead.'
                    )
                },
                status=status.HTTP_409_CONFLICT,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminApplicationListView(generics.ListAPIView):
    permission_classes = [IsAdminOrHR]
    serializer_class = ApplicationSerializer

    def get_queryset(self):
        qs = Application.objects.select_related('vacancy').order_by('-applied_at')
        app_status = self.request.query_params.get('status')
        vacancy_id = self.request.query_params.get('vacancy')
        if app_status and app_status != 'all':
            qs = qs.filter(status=app_status)
        if vacancy_id and vacancy_id != 'all':
            if vacancy_id == 'general':
                qs = qs.filter(vacancy__isnull=True)
            else:
                qs = qs.filter(vacancy_id=vacancy_id)
        return qs


class AdminApplicationDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOrHR]
    serializer_class = ApplicationSerializer
    queryset = Application.objects.select_related('vacancy').all()


class AdminApplicationCVDownloadView(APIView):
    """JWT-protected private CV download endpoint (admin, hr, or superuser only)."""

    permission_classes = [IsAdminOrHR]

    def get(self, request, application_id):
        application = get_object_or_404(Application, pk=application_id)
        if not application.cv_file:
            raise Http404('CV file not found.')

        try:
            file_handle = application.cv_file.open('rb')
        except FileNotFoundError as exc:
            raise Http404('CV file not found on storage.') from exc

        filename = os.path.basename(application.cv_file.name)
        return FileResponse(file_handle, as_attachment=True, filename=filename)


class AdminEnquiryListView(generics.ListAPIView):
    permission_classes = [IsAdminOrEditor]
    serializer_class = EnquirySerializer

    def get_queryset(self):
        qs = Enquiry.objects.all().order_by('-created_at')
        is_read = self.request.query_params.get('is_read')
        if is_read == 'true':
            qs = qs.filter(is_read=True)
        elif is_read == 'false':
            qs = qs.filter(is_read=False)
        return qs


class AdminEnquiryDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOrEditor]
    serializer_class = EnquirySerializer
    queryset = Enquiry.objects.all()


class PublicEnquiryThrottle(AnonRateThrottle):
    scope = 'public_enquiry'


class PublicApplicationThrottle(AnonRateThrottle):
    scope = 'public_application'


class PublicVacancyListView(generics.ListAPIView):
    """Public read-only list of open vacancies whose deadline has not passed."""

    permission_classes = [AllowAny]
    serializer_class = VacancySerializer

    def get_queryset(self):
        today = timezone.localdate()
        return (
            Vacancy.objects.filter(status=Vacancy.Status.OPEN)
            .filter(Q(deadline__isnull=True) | Q(deadline__gte=today))
            .annotate(applicant_count=Count('applications'))
            .order_by('deadline', '-created_at')
        )


class PublicVacancyDetailView(generics.RetrieveAPIView):
    """Public read-only vacancy detail; closed/draft/expired return 404."""

    permission_classes = [AllowAny]
    serializer_class = VacancySerializer
    lookup_field = 'slug'

    def get_queryset(self):
        today = timezone.localdate()
        return (
            Vacancy.objects.filter(status=Vacancy.Status.OPEN)
            .filter(Q(deadline__isnull=True) | Q(deadline__gte=today))
            .annotate(applicant_count=Count('applications'))
        )


class PublicEnquiryCreateView(APIView):
    """Public create-only enquiry endpoint with rate limiting and honeypot check."""

    permission_classes = [AllowAny]
    throttle_classes = [PublicEnquiryThrottle]

    def post(self, request):
        # Honeypot spam field: silently accept bots without saving
        if str(request.data.get('website') or '').strip():
            return Response({'detail': 'Enquiry received.'}, status=status.HTTP_201_CREATED)

        name = str(request.data.get('name') or '').strip()[:150]
        email = str(request.data.get('email') or '').strip()
        phone = str(request.data.get('phone') or '').strip()[:50]
        subject = str(request.data.get('subject') or '').strip()[:255]
        message = str(request.data.get('message') or '').strip()

        if not name or '@' not in email or not subject or not message:
            return Response(
                {'detail': 'Name, valid email, subject, and message are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        Enquiry.objects.create(
            name=name,
            email=email,
            phone=phone,
            subject=subject,
            message=message,
        )
        return Response({'detail': 'Enquiry received.'}, status=status.HTTP_201_CREATED)


class PublicApplicationCreateView(APIView):
    """Public create-only job application endpoint with CV validation & rate limiting."""

    permission_classes = [AllowAny]
    throttle_classes = [PublicApplicationThrottle]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if str(request.data.get('website') or '').strip():
            return Response({'detail': 'Application received.'}, status=status.HTTP_201_CREATED)

        name = str(request.data.get('name') or '').strip()[:150]
        email = str(request.data.get('email') or '').strip()
        phone = str(request.data.get('phone') or '').strip()[:50]
        cover_letter = str(request.data.get('cover_letter') or '').strip()
        cv_file = request.FILES.get('cv_file')
        vacancy_id = request.data.get('vacancy')

        if not name or '@' not in email or not cv_file:
            return Response(
                {'detail': 'Name, valid email, and a PDF/DOCX CV file are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        vacancy = None
        if vacancy_id not in (None, '', 'general'):
            today = timezone.localdate()
            vacancy = get_object_or_404(
                Vacancy.objects.filter(status=Vacancy.Status.OPEN).filter(
                    Q(deadline__isnull=True) | Q(deadline__gte=today)
                ),
                pk=vacancy_id,
            )

        app = Application(
            vacancy=vacancy,
            name=name,
            email=email,
            phone=phone,
            cv_file=cv_file,
            cover_letter=cover_letter,
        )
        try:
            app.full_clean()
        except Exception as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        app.save()
        return Response({'detail': 'Application received.'}, status=status.HTTP_201_CREATED)
