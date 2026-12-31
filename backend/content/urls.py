from django.urls import path

from .views import (
    AdminAlbumDetailView,
    AdminAlbumListCreateView,
    AdminAlbumPhotoUploadView,
    AdminAlbumReorderPhotosView,
    AdminAlbumSetCoverView,
    AdminImageUploadView,
    AdminLogoUploadView,
    AdminPageSectionListView,
    AdminPageSectionUpsertView,
    AdminPhotoDetailView,
    AdminProjectDetailView,
    AdminProjectListCreateView,
    AdminServiceDetailView,
    AdminServiceListCreateView,
    AdminSettingsView,
    AdminTeamMemberDetailView,
    AdminTeamMemberListCreateView,
)

app_name = 'content'

urlpatterns = [
    path('services/', AdminServiceListCreateView.as_view(), name='admin_service_list'),
    path('services/<int:pk>/', AdminServiceDetailView.as_view(), name='admin_service_detail'),
    path('projects/', AdminProjectListCreateView.as_view(), name='admin_project_list'),
    path('projects/<int:pk>/', AdminProjectDetailView.as_view(), name='admin_project_detail'),
    path('albums/', AdminAlbumListCreateView.as_view(), name='admin_album_list'),
    path('albums/<int:pk>/', AdminAlbumDetailView.as_view(), name='admin_album_detail'),
    path(
        'albums/<int:album_id>/photos/',
        AdminAlbumPhotoUploadView.as_view(),
        name='admin_album_photo_upload',
    ),
    path(
        'albums/<int:album_id>/photos/reorder/',
        AdminAlbumReorderPhotosView.as_view(),
        name='admin_album_photo_reorder',
    ),
    path(
        'albums/<int:album_id>/set-cover/',
        AdminAlbumSetCoverView.as_view(),
        name='admin_album_set_cover',
    ),
    path('photos/<int:pk>/', AdminPhotoDetailView.as_view(), name='admin_photo_detail'),
    path('page-sections/', AdminPageSectionListView.as_view(), name='admin_page_section_list'),
    path(
        'page-sections/<slug:page>/<slug:section_key>/',
        AdminPageSectionUpsertView.as_view(),
        name='admin_page_section_upsert',
    ),
    path('settings/', AdminSettingsView.as_view(), name='admin_settings'),
    path('settings/logo/', AdminLogoUploadView.as_view(), name='admin_settings_logo'),
    path('team/', AdminTeamMemberListCreateView.as_view(), name='admin_team_list'),
    path('team/<int:pk>/', AdminTeamMemberDetailView.as_view(), name='admin_team_detail'),
    path('upload-image/', AdminImageUploadView.as_view(), name='admin_upload_image'),
]
