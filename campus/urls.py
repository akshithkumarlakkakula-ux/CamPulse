from django.conf import settings
from django.http import FileResponse, HttpResponse
from django.urls import path

from . import auth, polls


def index(request):
    page = settings.BASE / "dist" / "index.html"
    if not page.exists():
        return HttpResponse("Run npm run build before starting CamPulse.", status=503)
    return FileResponse(page.open("rb"), content_type="text/html")


urlpatterns = [
    path("", index),
    path("api/session", auth.session),
    path("api/auth/send", auth.login, {"step": "send"}),
    path("api/auth/verify", auth.login, {"step": "verify"}),
    path("api/auth/logout", auth.logout),
    path("api/pulse", polls.pulse),
]
