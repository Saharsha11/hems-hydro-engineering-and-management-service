from django.db import models


class Setting(models.Model):
    key = models.CharField(max_length=100, unique=True)
    value = models.TextField(blank=True)

    class Meta:
        ordering = ['key']

    def __str__(self):
        return self.key


class PageSection(models.Model):
    page = models.CharField(max_length=100)
    section_key = models.CharField(max_length=100)
    content = models.JSONField(default=dict, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['page', 'section_key'],
                name='unique_page_section_key',
            )
        ]
        ordering = ['page', 'section_key']

    def __str__(self):
        return f"{self.page} - {self.section_key}"


class Service(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    description = models.TextField(blank=True)
    key_tasks = models.JSONField(default=list, blank=True)
    image = models.ImageField(upload_to='services/', blank=True, null=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=False)

    class Meta:
        ordering = ['sort_order', 'title']

    def __str__(self):
        return self.title


class Project(models.Model):
    class Status(models.TextChoices):
        ONGOING = 'ongoing', 'Ongoing'
        COMPLETED = 'completed', 'Completed'

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    type = models.CharField(max_length=100, blank=True)
    location = models.CharField(max_length=255, blank=True)
    client = models.CharField(max_length=255, blank=True)
    capacity = models.CharField(max_length=100, blank=True)
    year = models.PositiveIntegerField(blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ONGOING,
    )
    overview = models.TextField(blank=True)
    scope = models.TextField(blank=True)
    cover_image = models.ImageField(upload_to='projects/covers/', blank=True, null=True)
    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)

    class Meta:
        ordering = ['-year', 'title']

    def __str__(self):
        return self.title


class ProjectPhoto(models.Model):
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='photos',
    )
    image = models.ImageField(upload_to='projects/photos/')
    caption = models.CharField(max_length=255, blank=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['sort_order', 'id']

    def __str__(self):
        return self.caption or f"Photo for {self.project.title}"


class Album(models.Model):
    class Category(models.TextChoices):
        PROJECTS = 'projects', 'Projects'
        FIELDWORK = 'fieldwork', 'Fieldwork'
        TRAINING = 'training', 'Training'
        EVENTS = 'events', 'Events'

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    category = models.CharField(
        max_length=20,
        choices=Category.choices,
        default=Category.PROJECTS,
    )
    description = models.TextField(blank=True)
    location = models.CharField(max_length=255, blank=True)
    event_date = models.DateField(blank=True, null=True)
    cover_image = models.ImageField(upload_to='albums/covers/', blank=True, null=True)
    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)

    class Meta:
        ordering = ['-event_date', 'title']

    def __str__(self):
        return self.title


class Photo(models.Model):
    album = models.ForeignKey(
        Album,
        on_delete=models.CASCADE,
        related_name='photos',
    )
    image = models.ImageField(upload_to='albums/photos/')
    caption = models.CharField(max_length=255, blank=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['sort_order', 'id']

    def __str__(self):
        return self.caption or f"Photo in {self.album.title}"


class TeamMember(models.Model):
    name = models.CharField(max_length=150)
    position = models.CharField(max_length=150)
    photo = models.ImageField(upload_to='team/', blank=True, null=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['sort_order', 'name']

    def __str__(self):
        return f"{self.name} ({self.position})"
