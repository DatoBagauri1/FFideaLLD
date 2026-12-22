from functools import wraps
from django.conf import settings
from django.contrib.auth.views import redirect_to_login
from django.core.exceptions import PermissionDenied
from django.utils import timezone


def role(request):
    if hasattr(request, "_role"):
        return request._role
    user = request.user
    name = ""
    if user.is_authenticated:
        if user.is_superuser or user.groups.filter(name="Managers").exists():
            name = "Manager"
        elif hasattr(user, "mechanic") or user.groups.filter(name="Mechanics").exists():
            name = "Mechanic"
    elif settings.DEMO_MODE and request.META.get("REMOTE_ADDR") in ("127.0.0.1", "::1"):
        name = "Manager"
    request._role = name
    return name


def staff(view=None, *, manager=False):
    def decorator(fn):
        @wraps(fn)
        def protected(request, *args, **kwargs):
            if not role(request):
                if request.user.is_authenticated:
                    raise PermissionDenied
                return redirect_to_login(request.get_full_path())
            if manager and role(request) != "Manager":
                raise PermissionDenied
            return fn(request, *args, **kwargs)
        return protected
    return decorator(view) if view else decorator


def workspace(request):
    return {
        "role": role(request), "manager": role(request) == "Manager",
        "demo": settings.DEMO_MODE and role(request) == "Manager" and not request.user.is_authenticated,
        "operator": (request.user.get_full_name() or request.user.username) if request.user.is_authenticated else "Giorgi Beridze",
        "today": timezone.localdate(),
    }
