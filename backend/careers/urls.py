from django.urls import path

from . import views

app_name = 'careers'

urlpatterns = [
    path(
        'applications/<int:application_id>/cv/',
        views.download_cv,
        name='download_cv',
    ),
]
