"""Supabase checks the code. Only Django's session cookie reaches the browser."""
import json
import re
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from uuid import UUID

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import JsonResponse
from django.middleware.csrf import rotate_token
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST


def error(message, status=400):
    return JsonResponse({"message": message}, status=status)


def payload(request):
    if request.content_type != "application/json":
        return {}
    try:
        data = json.loads(request.body)
    except (ValueError, RecursionError):
        return {}
    return data if isinstance(data, dict) else {}


def provider(endpoint, fields):
    request = Request(
        f"{settings.SUPABASE_URL}/auth/v1/{endpoint}",
        data=json.dumps(fields).encode(),
        headers={"apikey": settings.SUPABASE_KEY, "Content-Type": "application/json"},
    )
    with urlopen(request, timeout=10) as response:
        return json.load(response)


@never_cache
@ensure_csrf_cookie
@require_GET
def session(request):
    return JsonResponse({"signedIn": bool(request.session.get("member"))})


@never_cache
@require_POST
def login(request, step):
    if not settings.SUPABASE_KEY or not settings.SUPABASE_URL.startswith("https://"):
        return error("Email login is unavailable. You can still try the demo.", 503)
    body = payload(request)
    email = body.get("email")
    if not isinstance(email, str):
        return error("Enter an email address.")
    email = email.strip().lower()
    try:
        validate_email(email)
    except ValidationError:
        return error("Check the email address.")

    try:
        if step == "send":
            provider("otp", {"email": email, "create_user": True})
            return JsonResponse({"sent": True})

        code = body.get("code")
        if not isinstance(code, str) or not re.fullmatch(r"[0-9]{6,10}", code):
            return error("Enter the numeric code from your email.")
        result = provider("verify", {"email": email, "token": code, "type": "email"})
        user = result["user"]
        # A typed email or a display name cannot identify the administrator.
        if not user.get("email_confirmed_at") or user["email"].lower() != email:
            return error("Email verification failed.", 401)
        member = str(UUID(user["id"]))
        lifetime = min(int(result["expires_in"]), settings.SESSION_COOKIE_AGE)
        if lifetime <= 0:
            return error("Request a fresh code.", 401)
    except HTTPError as exc:
        if exc.code == 429:
            return error("Too many attempts. Wait before requesting another code.", 429)
        if step == "verify" and exc.code in (400, 401, 403, 422):
            return error("That code is invalid or expired.", 401)
        return error("Email login is unavailable. Try again later.", 503)
    except (OSError, ValueError, TypeError, AttributeError, KeyError):
        return error("Could not verify your email. Please try again.", 503)

    # Replace any earlier session so a different user on this device starts clean.
    request.session.flush()
    request.session.update({"member": member, "email": email})
    request.session.set_expiry(lifetime)
    rotate_token(request)
    return JsonResponse({"signedIn": True})


@never_cache
@require_POST
def logout(request):
    request.session.flush()
    rotate_token(request)
    return JsonResponse({"signedIn": False})
