from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html

from .models import Application, Enquiry, Vacancy


@admin.register(Vacancy)
class VacancyAdmin(admin.ModelAdmin):
    list_display = ('title', 'department', 'location', 'status', 'deadline', 'created_by', 'created_at')
    list_filter = ('status', 'department', 'job_type')
    search_fields = ('title', 'department', 'location')
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ('created_at',)


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'vacancy', 'status', 'applied_at', 'cv_download_link')
    list_filter = ('status', 'vacancy')
    search_fields = ('name', 'email', 'phone')
    exclude = ('cv_file',)
    readonly_fields = ('applied_at', 'cv_download_link')

    def has_add_permission(self, request):
        # Adding CVs through admin is disabled; applications come from the public form.
        return False

    @admin.display(description='CV File')
    def cv_download_link(self, obj):
        if not obj.pk or not obj.cv_file:
            return '—'
        url = reverse('careers:download_cv', args=[obj.pk])
        return format_html('<a href="{}">Download CV</a>', url)


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = ('subject', 'name', 'email', 'is_read', 'created_at')
    list_filter = ('is_read',)
    search_fields = ('subject', 'name', 'email', 'message')
    readonly_fields = ('created_at',)
    list_editable = ('is_read',)
