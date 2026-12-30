from django.urls import path

from .views import AdminUserDetailView, AdminUserListCreateView

app_name = 'accounts_api'

urlpatterns = [
    path('users/', AdminUserListCreateView.as_view(), name='admin_user_list'),
    path('users/<int:pk>/', AdminUserDetailView.as_view(), name='admin_user_detail'),
]
