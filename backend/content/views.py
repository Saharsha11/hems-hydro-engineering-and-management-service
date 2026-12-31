import os
import uuid

from django.core.files.storage import default_storage
from django.db import transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Album, PageSection, Photo, Project, Service, Setting
from .serializers import (
    AlbumSerializer,
    PageSectionSerializer,
    PhotoSerializer,
    ProjectSerializer,
    ServiceSerializer,
)


class AdminServiceListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ServiceSerializer
    queryset = Service.objects.all().order_by('sort_order', 'title')


class AdminServiceDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ServiceSerializer
    queryset = Service.objects.all()


class AdminPageSectionListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = PageSectionSerializer

    def get_queryset(self):
        qs = PageSection.objects.all().order_by('page', 'section_key')
        page = self.request.query_params.get('page')
        if page:
            qs = qs.filter(page=page)
        return qs


class AdminPageSectionUpsertView(APIView):
    permission_classes = [IsAuthenticated]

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
        return Response(PageSectionSerializer(section).data)


class AdminProjectListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ProjectSerializer
    queryset = Project.objects.all().order_by('-year', 'title')


class AdminProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]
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
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = AlbumSerializer

    def get_queryset(self):
        return _albums_queryset()


class AdminAlbumDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = AlbumSerializer

    def get_queryset(self):
        return _albums_queryset()


class AdminAlbumPhotoUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, album_id):
        album = get_object_or_404(Album, pk=album_id)
        files = request.FILES.getlist('images') or request.FILES.getlist('image')
        if not files:
            return Response(
                {'detail': 'No image files provided.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        next_order = (
            album.photos.order_by('-sort_order').values_list('sort_order', flat=True).first()
        )
        start_order = (next_order + 1) if next_order is not None else 0

        created_photos = []
        with transaction.atomic():
            for idx, uploaded_file in enumerate(files):
                if uploaded_file.size > 10 * 1024 * 1024:
                    return Response(
                        {'detail': f'{uploaded_file.name} exceeds the 10 MB limit.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                photo = Photo.objects.create(
                    album=album,
                    image=uploaded_file,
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
    permission_classes = [IsAuthenticated]

    def post(self, request, album_id):
        album = get_object_or_404(Album, pk=album_id)
        items = request.data.get('photos', [])
        if not isinstance(items, list):
            return Response(
                {'detail': 'photos must be a list.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        photo_map = {p.id: p for p in album.photos.all()}
        updated = []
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
                updated.append(photo)

        album_obj = _albums_queryset().get(pk=album.pk)
        return Response(AlbumSerializer(album_obj, context={'request': request}).data)


class AdminAlbumSetCoverView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, album_id):
        album = get_object_or_404(Album, pk=album_id)
        photo_id = request.data.get('photo_id')
        photo = get_object_or_404(Photo, pk=photo_id, album=album)
        album.cover_image = photo.image.name
        album.save(update_fields=['cover_image'])
        album_obj = _albums_queryset().get(pk=album.pk)
        return Response(AlbumSerializer(album_obj, context={'request': request}).data)


class AdminPhotoDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = PhotoSerializer
    queryset = Photo.objects.all()


class AdminSettingsView(APIView):
    permission_classes = [IsAuthenticated]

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
        data = {s.key: s.value for s in Setting.objects.all()}
        return Response(data)


PUBLIC_SETTING_KEYS = {
    'company_legal_name',
    'company_short_name',
    'company_address',
    'company_phone',
    'company_email',
    'social_linkedin',
    'social_facebook',
}


class PublicSettingsView(APIView):
    """Public read-only endpoint exposing safe site settings for the public website."""

    permission_classes = [AllowAny]

    def get(self, request):
        data = {
            s.key: s.value
            for s in Setting.objects.filter(key__in=PUBLIC_SETTING_KEYS)
        }
        return Response(data)


ALLOWED_IMAGE_EXTS = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}


class AdminImageUploadView(APIView):
    """Upload a page section image from the user's computer into MEDIA_ROOT/pages/."""

    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        image_file = request.FILES.get('image')
        if not image_file:
            return Response(
                {'detail': 'No image file provided.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if image_file.size > 10 * 1024 * 1024:
            return Response(
                {'detail': 'Image must be 10 MB or smaller.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        ext = os.path.splitext(image_file.name)[1].lower()
        if ext not in ALLOWED_IMAGE_EXTS:
            return Response(
                {'detail': 'Unsupported file type. Use JPG, PNG, WebP, or GIF.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        filename = f'pages/{uuid.uuid4().hex}{ext}'
        saved_path = default_storage.save(filename, image_file)
        relative_url = default_storage.url(saved_path)
        absolute_url = request.build_absolute_uri(relative_url)
        return Response(
            {'url': relative_url, 'absolute_url': absolute_url},
            status=status.HTTP_201_CREATED,
        )
