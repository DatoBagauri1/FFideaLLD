"""Django settings. Demo conveniences are disabled when DEBUG is off."""
import os
from pathlib import Path
from urllib.parse import parse_qsl, unquote, urlsplit
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent
# Each host sets its own variable during builds and at runtime.
RENDER = bool(os.getenv("RENDER"))
VERCEL = bool(os.getenv("VERCEL"))
DATABASE_URL = os.getenv("DATABASE_URL", "")
# A database URL also means a hosted site, so a missing host variable cannot turn debug pages on.
DEBUG = os.getenv("DJANGO_DEBUG", "0" if RENDER or VERCEL or DATABASE_URL else "1") == "1"
DEMO_MODE = DEBUG and os.getenv("MOTIONCARE_DEMO", "1") == "1"
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "insecure-local-motioncare" if DEBUG else "")
if not SECRET_KEY:
    raise ImproperlyConfigured("Set DJANGO_SECRET_KEY")


def env_list(name, default=""):
    return [value.strip() for value in os.getenv(name, default).split(",") if value.strip()]


ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,[::1]")
CSRF_TRUSTED_ORIGINS = env_list("DJANGO_CSRF_TRUSTED_ORIGINS")
if RENDER_HOST := os.getenv("RENDER_EXTERNAL_HOSTNAME"):
    ALLOWED_HOSTS.append(RENDER_HOST)
    CSRF_TRUSTED_ORIGINS.append(f"https://{RENDER_HOST}")
if VERCEL:
    # Vercel routes only this project's own hostnames here, including one per deployment.
    ALLOWED_HOSTS += [".vercel.app", *env_list("VERCEL_PROJECT_PRODUCTION_URL")]
INSTALLED_APPS = [
    "django.contrib.admin", "django.contrib.auth", "django.contrib.contenttypes",
    "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles",
    "rest_framework", "operations",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware", "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware", "django.middleware.common.CommonMiddleware",
    "operations.translations.locale_middleware",
    "django.middleware.csrf.CsrfViewMiddleware", "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware", "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
ROOT_URLCONF = "motioncare.urls"
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [BASE_DIR / "templates"], "APP_DIRS": True,
    "OPTIONS": {"builtins": ["operations.templatetags.ui"], "context_processors": [
        "django.template.context_processors.request", "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages", "operations.access.workspace",
        "operations.translations.locale_context",
    ]},
}]
WSGI_APPLICATION = "motioncare.wsgi.application"
if DATABASE_URL:
    url = urlsplit(DATABASE_URL)
    DATABASES = {"default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": unquote(url.path[1:]), "USER": unquote(url.username or ""), "PASSWORD": unquote(url.password or ""),
        "HOST": url.hostname or "", "PORT": url.port or "", "OPTIONS": dict(parse_qsl(url.query)),
        "DISABLE_SERVER_SIDE_CURSORS": True,  # Transaction poolers such as Neon's cannot keep them open.
    }}
elif VERCEL:
    raise ImproperlyConfigured("Set DATABASE_URL: connect a Neon Postgres database under Storage in the Vercel project.")
elif os.getenv("POSTGRES_DB"):
    DATABASES = {"default": {
        "ENGINE": "django.db.backends.postgresql",
        **{k: os.getenv("POSTGRES_" + k, default) for k, default in
           [("USER", "postgres"), ("PASSWORD", ""), ("HOST", "localhost"), ("PORT", "5432")]},
        "NAME": os.environ["POSTGRES_DB"], "CONN_MAX_AGE": 60,
        "OPTIONS": {"sslmode": os.getenv("PGSSLMODE", "prefer")},
    }}
else:
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3",
                            "NAME": os.getenv("SQLITE_PATH") or BASE_DIR / "db.sqlite3", "OPTIONS": {"timeout": 20, "transaction_mode": "IMMEDIATE"}}}
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation." + n} for n in
    ["UserAttributeSimilarityValidator", "MinimumLengthValidator", "CommonPasswordValidator", "NumericPasswordValidator"]
]
LANGUAGE_CODE = "ka"
LANGUAGES = [("ka", "ქართული"), ("en", "English")]
TIME_ZONE = "Asia/Tbilisi"
USE_I18N = USE_TZ = True
STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "operations.storage.DatabaseStorage" if VERCEL else "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage" if DEBUG
                    else "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}
MEDIA_ROOT = os.getenv("MEDIA_ROOT") or BASE_DIR / "media"
MAX_UPLOAD_MB = 4 if VERCEL else 20  # Vercel rejects requests over 4.5 MB before they reach Django.
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
REST_FRAMEWORK = {"DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"]}
LOGIN_URL = "/login/"
LOGIN_REDIRECT_URL = "/"
LOGOUT_REDIRECT_URL = "/login/"
SECURE_REFERRER_POLICY = "same-origin"
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = SECURE_SSL_REDIRECT = not DEBUG
SECURE_HSTS_SECONDS = 31536000 if not DEBUG else 0
if RENDER or VERCEL:
    # These hosts terminate TLS and always set this header. Do not trust it on hosts without such a proxy.
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
if not DEBUG:
    # Django only emails errors by default in production. Send them to the host's log instead.
    LOGGING = {
        "version": 1, "disable_existing_loggers": False,
        "handlers": {"console": {"class": "logging.StreamHandler"}},
        "root": {"handlers": ["console"], "level": "WARNING"},
        "loggers": {"django": {"handlers": ["console"], "level": "WARNING", "propagate": False}},
    }
CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", "")
CRON_SECRET = os.getenv("CRON_SECRET", "")
