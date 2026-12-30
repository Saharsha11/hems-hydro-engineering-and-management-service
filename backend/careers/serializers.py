from django.utils.text import slugify
from rest_framework import serializers

from .models import Application, Enquiry, Vacancy


class VacancySerializer(serializers.ModelSerializer):
    applicant_count = serializers.IntegerField(read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Vacancy
        fields = (
            'id',
            'title',
            'slug',
            'department',
            'location',
            'job_type',
            'openings',
            'salary',
            'overview',
            'responsibilities',
            'requirements',
            'qualifications',
            'benefits',
            'deadline',
            'status',
            'applicant_count',
            'created_by_name',
            'created_at',
        )
        read_only_fields = ('id', 'applicant_count', 'created_by_name', 'created_at')
        extra_kwargs = {
            'slug': {'required': False, 'allow_blank': True},
            'deadline': {'required': False, 'allow_null': True},
        }

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.name or obj.created_by.email
        return ''

    def _build_unique_slug(self, title, exclude_pk=None):
        base = slugify(title) or 'vacancy'
        slug = base
        counter = 2
        qs = Vacancy.objects.all()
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


class ApplicationSerializer(serializers.ModelSerializer):
    vacancy_title = serializers.SerializerMethodField()
    cv_filename = serializers.SerializerMethodField()
    cv_size = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = (
            'id',
            'vacancy',
            'vacancy_title',
            'name',
            'email',
            'phone',
            'cover_letter',
            'cv_filename',
            'cv_size',
            'status',
            'notes',
            'applied_at',
        )
        read_only_fields = (
            'id',
            'vacancy',
            'vacancy_title',
            'name',
            'email',
            'phone',
            'cover_letter',
            'cv_filename',
            'cv_size',
            'applied_at',
        )

    def get_vacancy_title(self, obj):
        return obj.vacancy.title if obj.vacancy else 'General Application'

    def get_cv_filename(self, obj):
        if not obj.cv_file:
            return ''
        import os
        return os.path.basename(obj.cv_file.name)

    def get_cv_size(self, obj):
        if not obj.cv_file:
            return 0
        try:
            return obj.cv_file.size
        except (FileNotFoundError, OSError):
            return 0


class EnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Enquiry
        fields = (
            'id',
            'name',
            'email',
            'phone',
            'subject',
            'message',
            'is_read',
            'created_at',
        )
        read_only_fields = (
            'id',
            'name',
            'email',
            'phone',
            'subject',
            'message',
            'created_at',
        )
