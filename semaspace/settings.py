
import os
from pathlib import Path

from dotenv import load_dotenv
import dj_database_url

load_dotenv()

# ==========================================
# BASE DIRECTORY
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent


# ==========================================
# ENVIRONMENT CONFIGURATION
# ==========================================

DEBUG = os.environ.get("DEBUG", "False").lower() == "true"


# ==========================================
# SECURITY SETTINGS
# ==========================================

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY")

if not SECRET_KEY:
    if DEBUG:
        SECRET_KEY = "django-insecure-local-development-only-key"
    else:
        raise ValueError(
            "DJANGO_SECRET_KEY must be configured in production."
        )

ALLOWED_HOSTS = [
    "127.0.0.1",
    "localhost",
    "testserver",
    "sema-space-project.onrender.com",
]


# ==========================================
# CORS CONFIGURATION
# ==========================================

CORS_ALLOWED_ORIGINS = [
    "https://react-frontend-eosin-one.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

CORS_ALLOW_CREDENTIALS = True


# ==========================================
# CSRF CONFIGURATION
# ==========================================

CSRF_TRUSTED_ORIGINS = [
    "https://react-frontend-eosin-one.vercel.app",
    "https://sema-space-project.onrender.com",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

CSRF_COOKIE_HTTPONLY = False


# ==========================================
# COOKIE SECURITY
# ==========================================

if DEBUG:
    CSRF_COOKIE_SAMESITE = "Lax"
    CSRF_COOKIE_SECURE = False

    SESSION_COOKIE_SAMESITE = "Lax"
    SESSION_COOKIE_SECURE = False

else:
    CSRF_COOKIE_SAMESITE = "None"
    CSRF_COOKIE_SECURE = True

    SESSION_COOKIE_SAMESITE = "None"
    SESSION_COOKIE_SECURE = True


# ==========================================
# APPLICATION DEFINITION
# ==========================================

INSTALLED_APPS = [
    "corsheaders",

    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",

    "accounts",
    "wellness",
    "journal",
    "counselling",
    "resources",
    "administration",
    "fund",
]


# ==========================================
# MIDDLEWARE
# ==========================================

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",

    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]


# ==========================================
# URL CONFIGURATION
# ==========================================

ROOT_URLCONF = "semaspace.urls"


# ==========================================
# TEMPLATES
# ==========================================

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,

        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]


# ==========================================
# WSGI CONFIGURATION
# ==========================================

WSGI_APPLICATION = "semaspace.wsgi.application"


# ==========================================
# DATABASE CONFIGURATION
# ==========================================

DATABASE_URL = os.environ.get("DATABASE_URL")

if not DEBUG and not DATABASE_URL:
    raise ValueError(
        "DATABASE_URL must be configured in production."
    )

DATABASES = {
    "default": dj_database_url.config(
        default=(
            f"sqlite:///{BASE_DIR / 'db.sqlite3'}"
            if DEBUG else None
        ),
        conn_max_age=600,
        conn_health_checks=True,
    )
}


# ==========================================
# PASSWORD VALIDATION
# ==========================================

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]


# ==========================================
# INTERNATIONALIZATION
# ==========================================

LANGUAGE_CODE = "en-us"

TIME_ZONE = "Africa/Nairobi"

USE_I18N = True

USE_TZ = True


# ==========================================
# STATIC FILES
# ==========================================

STATIC_URL = "/static/"

STATIC_ROOT = BASE_DIR / "staticfiles"

STATICFILES_DIRS = [
    BASE_DIR / "static"
]


# ==========================================
# EMAIL CONFIGURATION
# ==========================================

EMAIL_BACKEND = (
    "django.core.mail.backends.console.EmailBackend"
)


# ==========================================
# CUSTOM USER MODEL
# ==========================================

AUTH_USER_MODEL = "accounts.User"


# ==========================================
# SAFARICOM DARAJA CONFIGURATION
# ==========================================

DARAJA_BASE_URL = os.environ.get(
    "DARAJA_BASE_URL",
    "https://sandbox.safaricom.co.ke"
)

DARAJA_CONSUMER_KEY = os.environ.get(
    "DARAJA_CONSUMER_KEY", ""
)

DARAJA_CONSUMER_SECRET = os.environ.get(
    "DARAJA_CONSUMER_SECRET", ""
)

DARAJA_BUSINESS_SHORTCODE = os.environ.get(
    "DARAJA_BUSINESS_SHORTCODE", "174379"
)

DARAJA_PASSKEY = os.environ.get(
    "DARAJA_PASSKEY", ""
)

DARAJA_CALLBACK_URL = os.environ.get(
    "DARAJA_CALLBACK_URL", ""
)


# ==========================================
# PROXY / HTTPS CONFIGURATION
# ==========================================

if not DEBUG:
    SECURE_PROXY_SSL_HEADER = (
        "HTTP_X_FORWARDED_PROTO",
        "https"
    )

    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_HTTPONLY = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    X_FRAME_OPTIONS = "DENY"


# ==========================================
# DEFAULT PRIMARY KEY
# ==========================================

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
