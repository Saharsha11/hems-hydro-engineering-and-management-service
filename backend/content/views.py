import os
import uuid

from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.files.storage import default_storage
from django.db import transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminOnly, IsAdminOrEditor

from .models import Album, PageSection, Photo, Project, Service, Setting, TeamMember
from .revalidation import trigger_frontend_revalidation
from .serializers import (
    AlbumSerializer,
    PageSectionSerializer,
    PhotoSerializer,
    ProjectSerializer,
    PublicProjectSerializer,
    ServiceSerializer,
    TeamMemberSerializer,
)
from .validators import convert_to_avif, validate_uploaded_image


class AdminServiceListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ServiceSerializer
    queryset = Service.objects.all().order_by('sort_order', 'title')


class AdminServiceDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ServiceSerializer
    queryset = Service.objects.all()


class AdminPageSectionListView(generics.ListAPIView):
    permission_classes = [IsAdminOrEditor]
    serializer_class = PageSectionSerializer

    def get_queryset(self):
        qs = PageSection.objects.all().order_by('page', 'section_key')
        page = self.request.query_params.get('page')
        if page:
            qs = qs.filter(page=page)
        return qs


class AdminPageSectionUpsertView(APIView):
    permission_classes = [IsAdminOrEditor]

    def put(self, request, page, section_key):
        content = request.data.get('content', {})
        if not isinstance(content, dict):
            return Response(
                {'detail': 'content must be a JSON object.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        section, _created = PageSection.objects.update_or_create(
            page=page,
            section_key=section_key,
            defaults={'content': content},
        )
        trigger_frontend_revalidation(tags=[f'page-{page}'], paths=['/', f'/{page}'])
        return Response(PageSectionSerializer(section).data)


class AdminProjectListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ProjectSerializer
    queryset = Project.objects.all().order_by('-year', 'title')


class AdminProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ProjectSerializer
    queryset = Project.objects.all()


def _albums_queryset():
    return (
        Album.objects.annotate(
            photo_count=Count('photos'),
            missing_captions_count=Count('photos', filter=Q(photos__caption='')),
        )
        .prefetch_related('photos')
        .order_by('-event_date', 'title')
    )


class AdminAlbumListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = AlbumSerializer

    def get_queryset(self):
        return _albums_queryset()


class AdminAlbumDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = AlbumSerializer

    def get_queryset(self):
        return _albums_queryset()


class AdminAlbumPhotoUploadView(APIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, album_id):
        album = get_object_or_404(Album, pk=album_id)
        files = request.FILES.getlist('images') or request.FILES.getlist('image')
        if not files:
            return Response(
                {'detail': 'No image files provided.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        for uploaded_file in files:
            try:
                validate_uploaded_image(uploaded_file, max_mb=10, is_logo=False)
            except DjangoValidationError as exc:
                return Response(
                    {'detail': f'{uploaded_file.name}: {exc.messages[0]}'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        next_order = (
            album.photos.order_by('-sort_order').values_list('sort_order', flat=True).first()
        )
        start_order = (next_order + 1) if next_order is not None else 0

        created_photos = []
        with transaction.atomic():
            for idx, uploaded_file in enumerate(files):
                avif_file = convert_to_avif(uploaded_file)
                photo = Photo.objects.create(
                    album=album,
                    image=avif_file,
                    caption='',
                    sort_order=start_order + idx,
                )
                created_photos.append(photo)

            if not album.cover_image and created_photos:
                album.cover_image = created_photos[0].image.name
                album.save(update_fields=['cover_image'])

        serializer = PhotoSerializer(created_photos, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AdminAlbumReorderPhotosView(APIView):
    permission_classes = [IsAdminOrEditor]

    def post(self, request, album_id):
        album = get_object_or_404(Album, pk=album_id)
        items = request.data.get('photos', [])
        if not isinstance(items, list):
            return Response(
                {'detail': 'photos must be a list.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        photo_map = {p.id: p for p in album.photos.all()}
        with transaction.atomic():
            for idx, item in enumerate(items):
                photo_id = item.get('id')
                photo = photo_map.get(photo_id)
                if not photo:
                    continue
                if 'caption' in item:
                    photo.caption = str(item.get('caption') or '')[:255]
                photo.sort_order = int(item.get('sort_order', idx))
                photo.save(update_fields=['caption', 'sort_order'])

        album_obj = _albums_queryset().get(pk=album.pk)
        return Response(AlbumSerializer(album_obj, context={'request': request}).data)


class AdminAlbumSetCoverView(APIView):
    permission_classes = [IsAdminOrEditor]

    def post(self, request, album_id):
        album = get_object_or_404(Album, pk=album_id)
        photo_id = request.data.get('photo_id')
        photo = get_object_or_404(Photo, pk=photo_id, album=album)
        album.cover_image = photo.image.name
        album.save(update_fields=['cover_image'])
        album_obj = _albums_queryset().get(pk=album.pk)
        return Response(AlbumSerializer(album_obj, context={'request': request}).data)


class AdminPhotoDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = PhotoSerializer
    queryset = Photo.objects.all()


PUBLIC_SETTING_KEYS = {
    'company_legal_name',
    'company_short_name',
    'company_address',
    'company_phone',
    'company_email',
    'company_office_hours',
    'company_footer_summary',
    'company_copyright',
    'company_logo',
    'social_linkedin',
    'social_facebook',
}


class AdminSettingsView(APIView):
    permission_classes = [IsAdminOnly]

    def get(self, request):
        data = {s.key: s.value for s in Setting.objects.all()}
        return Response(data)

    def put(self, request):
        if not isinstance(request.data, dict):
            return Response(
                {'detail': 'Expected a JSON object of key/value settings.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        with transaction.atomic():
            for key, value in request.data.items():
                clean_key = str(key).strip()[:100]
                if not clean_key:
                    continue
                Setting.objects.update_or_create(
                    key=clean_key,
                    defaults={'value': '' if value is None else str(value)},
                )
        trigger_frontend_revalidation(
            tags=['settings'],
            paths=['/', '/about', '/services', '/projects', '/gallery', '/careers', '/contact'],
        )
        data = {s.key: s.value for s in Setting.objects.all()}
        return Response(data)


class AdminLogoUploadView(APIView):
    """Upload a raster company logo (PNG, JPG, WebP; max 2 MB; NO SVG) — admin only."""

    permission_classes = [IsAdminOnly]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        logo_file = request.FILES.get('logo') or request.FILES.get('image')
        try:
            validate_uploaded_image(logo_file, max_mb=2, is_logo=True)
        except DjangoValidationError as exc:
            return Response(
                {'detail': exc.messages[0]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        avif_logo = convert_to_avif(logo_file, quality=85, max_width=1024)
        filename = f'branding/{avif_logo.name}'
        saved_path = default_storage.save(filename, avif_logo)
        relative_url = default_storage.url(saved_path)

        Setting.objects.update_or_create(
            key='company_logo',
            defaults={'value': relative_url},
        )
        trigger_frontend_revalidation(
            tags=['settings'],
            paths=['/', '/about', '/services', '/projects', '/gallery', '/careers', '/contact'],
        )
        return Response(
            {
                'url': relative_url,
                'absolute_url': request.build_absolute_uri(relative_url),
            },
            status=status.HTTP_201_CREATED,
        )


class PublicSettingsView(APIView):
    """Public read-only endpoint exposing safe site settings for the public website."""

    permission_classes = [AllowAny]

    def get(self, request):
        data = {
            s.key: s.value
            for s in Setting.objects.filter(key__in=PUBLIC_SETTING_KEYS)
        }
        return Response(data)


class PublicPageSectionsView(APIView):
    """Public read-only endpoint returning PageSection JSON content for a given page."""

    permission_classes = [AllowAny]

    def get(self, request, page):
        sections = PageSection.objects.filter(page=page)
        data = {section.section_key: section.content for section in sections}
        return Response(data)


class PublicServiceListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ServiceSerializer
    queryset = Service.objects.filter(is_published=True).order_by('sort_order', 'title')


class PublicServiceDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = ServiceSerializer
    lookup_field = 'slug'
    queryset = Service.objects.filter(is_published=True)


class PublicProjectListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicProjectSerializer

    def get_queryset(self):
        qs = (
            Project.objects.filter(is_published=True)
            .prefetch_related('photos')
            .order_by('-year', 'title')
        )
        if self.request.query_params.get('featured') in ('true', '1'):
            qs = qs.filter(is_featured=True)
        return qs


class PublicProjectDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicProjectSerializer
    lookup_field = 'slug'
    queryset = Project.objects.filter(is_published=True).prefetch_related('photos')


class PublicAlbumListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = AlbumSerializer

    def get_queryset(self):
        return _albums_queryset().filter(is_published=True)


class PublicAlbumDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = AlbumSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return _albums_queryset().filter(is_published=True)


class PublicTeamListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = TeamMemberSerializer
    queryset = TeamMember.objects.all().order_by('sort_order', 'name')


class AdminTeamMemberListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = TeamMemberSerializer
    queryset = TeamMember.objects.all().order_by('sort_order', 'name')


class AdminTeamMemberDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = TeamMemberSerializer
    queryset = TeamMember.objects.all()


class AdminImageUploadView(APIView):
    """Upload a validated raster page section image into MEDIA_ROOT/pages/."""

    permission_classes = [IsAdminOrEditor]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        image_file = request.FILES.get('image')
        try:
            validate_uploaded_image(image_file, max_mb=10, is_logo=False)
        except DjangoValidationError as exc:
            return Response(
                {'detail': exc.messages[0]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        avif_image = convert_to_avif(image_file)
        filename = f'pages/{avif_image.name}'
        saved_path = default_storage.save(filename, avif_image)
        relative_url = default_storage.url(saved_path)
        absolute_url = request.build_absolute_uri(relative_url)
        return Response(
            {'url': relative_url, 'absolute_url': absolute_url},
            status=status.HTTP_201_CREATED,
        )
