from django.urls import path

from .views import (
    AdminApplicationCVDownloadView,
    AdminApplicationDetailView,
    AdminApplicationListView,
    AdminEnquiryDetailView,
    AdminEnquiryListView,
    AdminVacancyDetailView,
    AdminVacancyListCreateView,
)

app_name = 'careers_api'

urlpatterns = [
    path('vacancies/', AdminVacancyListCreateView.as_view(), name='admin_vacancy_list'),
    path('vacancies/<int:pk>/', AdminVacancyDetailView.as_view(), name='admin_vacancy_detail'),
    path('applications/', AdminApplicationListView.as_view(), name='admin_application_list'),
    path(
        'applications/<int:pk>/',
        AdminApplicationDetailView.as_view(),
        name='admin_application_detail',
    ),
    path(
        'applications/<int:application_id>/cv/',
        AdminApplicationCVDownloadView.as_view(),
        name='admin_application_cv',
    ),
    path('enquiries/', AdminEnquiryListView.as_view(), name='admin_enquiry_list'),
    path('enquiries/<int:pk>/', AdminEnquiryDetailView.as_view(), name='admin_enquiry_detail'),
]
