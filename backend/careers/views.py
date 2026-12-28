import os

from django.http import FileResponse, Http404, HttpResponseForbidden
from django.shortcuts import get_object_or_404

from .models import Application

ALLOWED_CV_ROLES = {'admin', 'hr'}


def download_cv(request, application_id):
    """Stream a private CV file only to authenticated admin, hr, or superusers."""
    user = request.user
    if not user.is_authenticated:
        return HttpResponseForbidden('Authentication required.')
    if not (user.is_superuser or getattr(user, 'role', None) in ALLOWED_CV_ROLES):
        return HttpResponseForbidden('You do not have permission to download CVs.')

    application = get_object_or_404(Application, pk=application_id)
    if not application.cv_file:
        raise Http404('CV file not found.')

    try:
        file_handle = application.cv_file.open('rb')
    except FileNotFoundError as exc:
        raise Http404('CV file not found on storage.') from exc

    filename = os.path.basename(application.cv_file.name)
    return FileResponse(file_handle, as_attachment=True, filename=filename)
