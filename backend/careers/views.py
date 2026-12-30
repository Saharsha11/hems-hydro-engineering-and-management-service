import os

from django.db.models import Count, ProtectedError
from django.http import FileResponse, Http404, HttpResponseForbidden
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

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
    permission_classes = [IsAuthenticated]
    serializer_class = VacancySerializer

    def get_queryset(self):
        return _vacancies_queryset()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class AdminVacancyDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]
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
    permission_classes = [IsAuthenticated]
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
    permission_classes = [IsAuthenticated]
    serializer_class = ApplicationSerializer
    queryset = Application.objects.select_related('vacancy').all()


class AdminApplicationCVDownloadView(APIView):
    """JWT-protected private CV download endpoint (admin, hr, or superuser only)."""

    permission_classes = [IsAuthenticated]

    def get(self, request, application_id):
        user = request.user
        if not (user.is_superuser or getattr(user, 'role', None) in ALLOWED_CV_ROLES):
            return Response(
                {'detail': 'Only admin and HR accounts can download CVs.'},
                status=status.HTTP_403_FORBIDDEN,
            )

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
    permission_classes = [IsAuthenticated]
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
    permission_classes = [IsAuthenticated]
    serializer_class = EnquirySerializer
    queryset = Enquiry.objects.all()
