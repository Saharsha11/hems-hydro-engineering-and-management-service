from django.contrib import admin

from .models import (
    Album,
    PageSection,
    Photo,
    Project,
    ProjectPhoto,
    Service,
    Setting,
    TeamMember,
)


@admin.register(Setting)
class SettingAdmin(admin.ModelAdmin):
    list_display = ('key', 'value')
    search_fields = ('key', 'value')


@admin.register(PageSection)
class PageSectionAdmin(admin.ModelAdmin):
    list_display = ('page', 'section_key', 'updated_at')
    list_filter = ('page',)
    search_fields = ('page', 'section_key')
    readonly_fields = ('updated_at',)


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'sort_order', 'is_published')
    list_filter = ('is_published',)
    search_fields = ('title', 'slug')
    prepopulated_fields = {'slug': ('title',)}
    list_editable = ('sort_order', 'is_published')


class ProjectPhotoInline(admin.TabularInline):
    model = ProjectPhoto
    extra = 1
    fields = ('image', 'caption', 'sort_order')


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'type', 'location', 'year', 'status', 'is_featured', 'is_published')
    list_filter = ('status', 'is_featured', 'is_published', 'year')
    search_fields = ('title', 'location', 'client')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [ProjectPhotoInline]


@admin.register(ProjectPhoto)
class ProjectPhotoAdmin(admin.ModelAdmin):
    list_display = ('project', 'caption', 'sort_order')
    list_filter = ('project',)
    search_fields = ('caption', 'project__title')


class PhotoInline(admin.TabularInline):
    model = Photo
    extra = 1
    fields = ('image', 'caption', 'sort_order')


@admin.register(Album)
class AlbumAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'location', 'event_date', 'is_featured', 'is_published')
    list_filter = ('category', 'is_featured', 'is_published')
    search_fields = ('title', 'location')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [PhotoInline]


@admin.register(Photo)
class PhotoAdmin(admin.ModelAdmin):
    list_display = ('album', 'caption', 'sort_order')
    list_filter = ('album',)
    search_fields = ('caption', 'album__title')


@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ('name', 'position', 'sort_order')
    search_fields = ('name', 'position')
    list_editable = ('sort_order',)
