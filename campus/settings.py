import os
from pathlib import Path

import dj_database_url
from dotenv import load_dotenv
from django.core.exceptions import ImproperlyConfigured

BASE = Path(__file__).resolve().parent.parent
load_dotenv(BASE / ".env")
DEBUG = os.getenv("DJANGO_DEBUG") == "1"
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY") or ("local-development-only" if DEBUG else "")
if not SECRET_KEY:
    raise ImproperlyConfigured("Set DJANGO_SECRET_KEY or enable DJANGO_DEBUG=1 locally.")

ALLOWED_HOSTS = os.getenv("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
ROOT_URLCONF = "campus.urls"
INSTALLED_APPS = ["django.contrib.sessions", "campus"]
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
WHITENOISE_ROOT = BASE / "dist"
WHITENOISE_MAX_AGE = 0
DATABASES = {"default": (
    dj_database_url.parse(os.environ["DATABASE_URL"]) if os.getenv("DATABASE_URL")
    else {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE / "pilot.sqlite3",
          "OPTIONS": {"timeout": 15, "transaction_mode": "IMMEDIATE"}}
)}
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = not DEBUG
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_AGE = 3600
DATA_UPLOAD_MAX_MEMORY_SIZE = 16384
SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")
ADMIN_USER_ID = os.getenv("ADMIN_USER_ID", "")
