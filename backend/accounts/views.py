from django.db.models import Count, F
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from careers.models import Application, Enquiry, Vacancy

from .models import User
from .permissions import IsAdminOnly
from .serializers import (
    AdminTokenObtainPairSerializer,
    AdminUserSerializer,
    UserProfileSerializer,
)


class AdminTokenObtainPairView(TokenObtainPairView):
    serializer_class = AdminTokenObtainPairSerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserProfileSerializer(request.user).data)


class AdminOverviewView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        is_admin = user.is_superuser or getattr(user, 'role', None) == User.Role.ADMIN
        is_editor = is_admin or getattr(user, 'role', None) == User.Role.EDITOR
        is_hr = is_admin or getattr(user, 'role', None) == User.Role.HR

        recent_enquiries = (
            [
                {
                    'id': enquiry.id,
                    'name': enquiry.name,
                    'email': enquiry.email,
                    'subject': enquiry.subject,
                    'is_read': enquiry.is_read,
                    'created_at': enquiry.created_at.isoformat(),
                }
                for enquiry in Enquiry.objects.all()[:5]
            ]
            if is_editor
            else []
        )

        recent_applications = (
            [
                {
                    'id': app.id,
                    'name': app.name,
                    'vacancy_title': app.vacancy.title if app.vacancy else 'General Application',
                    'status': app.status,
                    'applied_at': app.applied_at.isoformat(),
                }
                for app in Application.objects.select_related('vacancy')[:5]
            ]
            if is_hr
            else []
        )

        closing_vacancies = (
            [
                {
                    'id': vacancy.id,
                    'title': vacancy.title,
                    'slug': vacancy.slug,
                    'openings': vacancy.openings,
                    'applicant_count': vacancy.applicant_count,
                    'deadline': vacancy.deadline.isoformat() if vacancy.deadline else None,
                }
                for vacancy in (
                    Vacancy.objects.filter(status=Vacancy.Status.OPEN)
                    .annotate(applicant_count=Count('applications'))
                    .order_by(F('deadline').asc(nulls_last=True), '-created_at')[:5]
                )
            ]
            if is_hr
            else []
        )

        return Response(
            {
                'recent_enquiries': recent_enquiries,
                'recent_applications': recent_applications,
                'closing_vacancies': closing_vacancies,
            }
        )


class AdminUserListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminOnly]
    serializer_class = AdminUserSerializer
    queryset = User.objects.all().order_by('-created_at')


class AdminUserDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOnly]
    serializer_class = AdminUserSerializer
    queryset = User.objects.all()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.pk == request.user.pk:
            return Response(
                {'detail': 'You cannot delete your own account.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().destroy(request, *args, **kwargs)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        current_password = str(request.data.get('current_password') or '')
        new_password = str(request.data.get('new_password') or '')

        if not current_password or not request.user.check_password(current_password):
            return Response(
                {'detail': 'Current password is incorrect.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(new_password) < 8:
            return Response(
                {'detail': 'New password must be at least 8 characters.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        request.user.set_password(new_password)
        request.user.save(update_fields=['password'])
        return Response({'detail': 'Password updated successfully.'})
