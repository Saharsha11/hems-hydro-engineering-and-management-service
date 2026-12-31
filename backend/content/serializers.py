import json

from django.utils.text import slugify
from rest_framework import serializers

from .models import Album, PageSection, Photo, Project, ProjectPhoto, Service, Setting, TeamMember
from .validators import convert_to_avif, validate_uploaded_image


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = (
            'id',
            'title',
            'slug',
            'description',
            'key_tasks',
            'image',
            'sort_order',
            'is_published',
        )
        extra_kwargs = {
            'slug': {'required': False, 'allow_blank': True},
            'key_tasks': {'required': False},
            'image': {'required': False, 'allow_null': True},
        }

    def validate_image(self, value):
        if value is None:
            return value
        validate_uploaded_image(value, max_mb=10, is_logo=False)
        return convert_to_avif(value)

    def validate_key_tasks(self, value):
        if isinstance(value, str):
            raw = value.strip()
            if not raw:
                return []
            try:
                parsed = json.loads(raw)
                if isinstance(parsed, list):
                    return [str(item).strip() for item in parsed if str(item).strip()]
            except json.JSONDecodeError:
                return [line.strip() for line in raw.splitlines() if line.strip()]
        if isinstance(value, list):
            return [str(item).strip() for item in value if str(item).strip()]
        return []

    def _build_unique_slug(self, title, exclude_pk=None):
        base = slugify(title) or 'service'
        slug = base
        counter = 2
        qs = Service.objects.all()
        if exclude_pk is not None:
            qs = qs.exclude(pk=exclude_pk)
        while qs.filter(slug=slug).exists():
            slug = f'{base}-{counter}'
            counter += 1
        return slug

    def create(self, validated_data):
        if not validated_data.get('slug'):
            validated_data['slug'] = self._build_unique_slug(validated_data.get('title', ''))
        return super().create(validated_data)

    def update(self, instance, validated_data):
        slug = validated_data.get('slug')
        if slug == '':
            validated_data['slug'] = self._build_unique_slug(
                validated_data.get('title', instance.title),
                exclude_pk=instance.pk,
            )
        return super().update(instance, validated_data)


class PageSectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PageSection
        fields = ('id', 'page', 'section_key', 'content', 'updated_at')
        read_only_fields = ('id', 'updated_at')


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = (
            'id',
            'title',
            'slug',
            'type',
            'location',
            'client',
            'capacity',
            'year',
            'status',
            'overview',
            'scope',
            'cover_image',
            'is_featured',
            'is_published',
        )
        extra_kwargs = {
            'slug': {'required': False, 'allow_blank': True},
            'year': {'required': False, 'allow_null': True},
            'cover_image': {'required': False, 'allow_null': True},
        }

    def validate_cover_image(self, value):
        if value is None:
            return value
        validate_uploaded_image(value, max_mb=10, is_logo=False)
        return convert_to_avif(value)

    def _build_unique_slug(self, title, exclude_pk=None):
        base = slugify(title) or 'project'
        slug = base
        counter = 2
        qs = Project.objects.all()
        if exclude_pk is not None:
            qs = qs.exclude(pk=exclude_pk)
        while qs.filter(slug=slug).exists():
            slug = f'{base}-{counter}'
            counter += 1
        return slug

    def create(self, validated_data):
        if not validated_data.get('slug'):
            validated_data['slug'] = self._build_unique_slug(validated_data.get('title', ''))
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if validated_data.get('slug') == '':
            validated_data['slug'] = self._build_unique_slug(
                validated_data.get('title', instance.title),
                exclude_pk=instance.pk,
            )
        return super().update(instance, validated_data)


class PhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Photo
        fields = ('id', 'album', 'image', 'caption', 'sort_order')
        read_only_fields = ('id',)


class AlbumSerializer(serializers.ModelSerializer):
    photo_count = serializers.IntegerField(read_only=True)
    missing_captions_count = serializers.IntegerField(read_only=True)
    photos = PhotoSerializer(many=True, read_only=True)

    class Meta:
        model = Album
        fields = (
            'id',
            'title',
            'slug',
            'category',
            'description',
            'location',
            'event_date',
            'cover_image',
            'is_featured',
            'is_published',
            'photo_count',
            'missing_captions_count',
            'photos',
        )
        extra_kwargs = {
            'slug': {'required': False, 'allow_blank': True},
            'event_date': {'required': False, 'allow_null': True},
            'cover_image': {'required': False, 'allow_null': True},
        }

    def validate_cover_image(self, value):
        if value is None:
            return value
        validate_uploaded_image(value, max_mb=10, is_logo=False)
        return convert_to_avif(value)

    def _build_unique_slug(self, title, exclude_pk=None):
        base = slugify(title) or 'album'
        slug = base
        counter = 2
        qs = Album.objects.all()
        if exclude_pk is not None:
            qs = qs.exclude(pk=exclude_pk)
        while qs.filter(slug=slug).exists():
            slug = f'{base}-{counter}'
            counter += 1
        return slug

    def create(self, validated_data):
        if not validated_data.get('slug'):
            validated_data['slug'] = self._build_unique_slug(validated_data.get('title', ''))
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if validated_data.get('slug') == '':
            validated_data['slug'] = self._build_unique_slug(
                validated_data.get('title', instance.title),
                exclude_pk=instance.pk,
            )
        return super().update(instance, validated_data)


class ProjectPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectPhoto
        fields = ('id', 'project', 'image', 'caption', 'sort_order')
        read_only_fields = ('id',)


class PublicProjectSerializer(serializers.ModelSerializer):
    photos = ProjectPhotoSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = (
            'id',
            'title',
            'slug',
            'type',
            'location',
            'client',
            'capacity',
            'year',
            'status',
            'overview',
            'scope',
            'cover_image',
            'is_featured',
            'photos',
        )


class TeamMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamMember
        fields = ('id', 'name', 'position', 'photo', 'sort_order')
        extra_kwargs = {
            'photo': {'required': False, 'allow_null': True},
        }

    def validate_photo(self, value):
        if value is None:
            return value
        validate_uploaded_image(value, max_mb=10, is_logo=False)
        return convert_to_avif(value)
