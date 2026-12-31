from rest_framework.permissions import BasePermission


def _is_admin(user):
    return bool(
        user
        and user.is_authenticated
        and (user.is_superuser or getattr(user, 'role', None) == 'admin')
    )


class IsAdminOnly(BasePermission):
    """Allow access only to admin role or superusers."""

    def has_permission(self, request, view):
        return _is_admin(request.user)


class IsAdminOrEditor(BasePermission):
    """Allow access to admin, editor, or superusers."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (_is_admin(user) or getattr(user, 'role', None) == 'editor')
        )


class IsAdminOrHR(BasePermission):
    """Allow access to admin, hr, or superusers."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (_is_admin(user) or getattr(user, 'role', None) == 'hr')
        )
