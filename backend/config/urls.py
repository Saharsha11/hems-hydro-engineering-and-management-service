"""
URL configuration for config project.
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from accounts.views import AdminOverviewView
from careers.views import (
    PublicApplicationCreateView,
    PublicEnquiryCreateView,
    PublicVacancyDetailView,
    PublicVacancyListView,
)
from content.views import (
    PublicAlbumDetailView,
    PublicAlbumListView,
    PublicPageSectionsView,
    PublicProjectDetailView,
    PublicProjectListView,
    PublicServiceDetailView,
    PublicServiceListView,
    PublicSettingsView,
    PublicTeamListView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),

    # Public read-only & create-only endpoints
    path('api/public/settings/', PublicSettingsView.as_view(), name='public_settings'),
    path('api/public/pages/<slug:page>/', PublicPageSectionsView.as_view(), name='public_page_sections'),
    path('api/public/services/', PublicServiceListView.as_view(), name='public_service_list'),
    path('api/public/services/<slug:slug>/', PublicServiceDetailView.as_view(), name='public_service_detail'),
    path('api/public/projects/', PublicProjectListView.as_view(), name='public_project_list'),
    path('api/public/projects/<slug:slug>/', PublicProjectDetailView.as_view(), name='public_project_detail'),
    path('api/public/albums/', PublicAlbumListView.as_view(), name='public_album_list'),
    path('api/public/albums/<slug:slug>/', PublicAlbumDetailView.as_view(), name='public_album_detail'),
    path('api/public/team/', PublicTeamListView.as_view(), name='public_team_list'),
    path('api/public/vacancies/', PublicVacancyListView.as_view(), name='public_vacancy_list'),
    path('api/public/vacancies/<slug:slug>/', PublicVacancyDetailView.as_view(), name='public_vacancy_detail'),
    path('api/public/enquiries/', PublicEnquiryCreateView.as_view(), name='public_enquiry_create'),
    path('api/public/applications/', PublicApplicationCreateView.as_view(), name='public_application_create'),

    # Admin JWT-protected endpoints
    path('api/admin/overview/', AdminOverviewView.as_view(), name='admin_overview'),
    path('api/admin/', include('content.urls')),
    path('api/admin/', include('careers.api_urls')),
    path('api/admin/', include('accounts.api_urls')),
    path('careers/', include('careers.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
