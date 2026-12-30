from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import AdminTokenObtainPairView, ChangePasswordView, MeView

app_name = 'accounts'

urlpatterns = [
    path('login/', AdminTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', MeView.as_view(), name='me'),
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),
]
