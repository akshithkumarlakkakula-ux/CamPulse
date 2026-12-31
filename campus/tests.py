from datetime import timedelta
from unittest.mock import patch
from urllib.error import HTTPError
from uuid import uuid4

from django.test import Client, TestCase, override_settings
from django.utils import timezone

from .models import Poll, Vote

OWNER = str(uuid4())
PROPOSAL = dict(action="create", question="Extend dinner?", category="Dining",
                detail="Keep a counter open until 10 PM.", tradeoff="Breakfast starts at 8 AM.", days=7)


def member(identity=None):
    client = Client()
    session = client.session
    session.update({"member":identity or str(uuid4()), "email":"student@example.org"})
    session.save()
    return client


def post(client, **body):
    return client.post("/api/pulse", body, content_type="application/json")


@override_settings(SUPABASE_URL="https://example.supabase.co", SUPABASE_KEY="test-only")
class LoginTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.client.get("/api/session")

    def login(self, step, **data):
        return self.client.post("/api/auth/" + step, data, content_type="application/json",
                                HTTP_X_CSRFTOKEN=self.client.cookies["csrftoken"].value)

    @patch("campus.auth.provider")
    def test_code_session_and_logout(self, provider):
        email = "visitor@example.net"
        self.assertEqual(self.login("send", email=email).status_code, 200)
        provider.assert_called_with("otp", {"email": email, "create_user": True})
        self.assertEqual(self.client.get("/api/pulse").status_code, 401)
        provider.return_value = {"user": {"id": str(uuid4()), "email": email,
                                         "email_confirmed_at": "2026-01-01"},
                                 "expires_in": 3600, "access_token": "private-token"}
        response = self.login("verify", email=email, code="012345", admin=True)
        provider.assert_called_with("verify", {"email": email, "token": "012345", "type": "email"})
        self.assertEqual(response.json(), {"signedIn": True})
        self.assertFalse(self.client.get("/api/pulse").json()["admin"])
        self.login("logout")
        self.assertEqual(self.client.get("/api/pulse").status_code, 401)

    @patch("campus.auth.provider")
    def test_wrong_expired_and_rate_limited(self, provider):
        for status, expected in ((403, 401), (429, 429), (500, 503)):
            provider.side_effect = HTTPError("", status, "", {}, None)
            result = self.login("verify", email="a@example.org", code="123456")
            self.assertEqual(result.status_code, expected)
            self.assertFalse(self.client.get("/api/session").json()["signedIn"])

    @patch("campus.auth.provider")
    def test_email_must_match(self, provider):
        provider.return_value = {"user": {"email": "b@example.org", "email_confirmed_at": "yes"}}
        self.assertEqual(self.login("verify", email="a@example.org", code="123456").status_code, 401)

    def test_csrf_required(self):
        self.assertEqual(self.client.post("/api/auth/send").status_code, 403)


@override_settings(ADMIN_USER_ID=OWNER)
class VotingTests(TestCase):
    def setUp(self):
        self.owner, self.author, self.other = member(OWNER), member(), member()
        self.poll = post(self.author, **PROPOSAL).json()["polls"][0]["id"]

    def test_privacy_and_decline(self):
        self.assertEqual(post(Client(), **PROPOSAL).status_code, 401)
        self.assertEqual(post(self.other, **dict(PROPOSAL, tradeoff=" ")).status_code, 400)
        self.assertEqual(post(self.author, action="open", id=self.poll).status_code, 403)
        self.assertEqual(post(self.other, action="vote", id=self.poll, choice="Agree").status_code, 404)
        self.assertEqual(post(self.owner, action="decline", id=self.poll).status_code, 400)
        post(self.owner, action="decline", id=self.poll, response="Duplicate")
        self.assertEqual(self.other.get("/api/pulse").json()["polls"], [])
        self.assertEqual(self.author.get("/api/pulse").json()["polls"][0]["response"], "Duplicate")

    def test_25_separate_sessions_can_vote_then_change_their_minds(self):
        post(self.owner, action="open", id=self.poll)
        people = [member() for _ in range(25)]
        for person in people:
            result = post(person, action="vote", id=self.poll, choice="Agree", note="Try Fridays")
            self.assertEqual(result.json()["polls"][0]["counts"], {})
        post(people[0], action="vote", id=self.poll, choice="Neutral")
        self.assertEqual(Vote.objects.count(), 25)
        self.assertEqual(self.other.get("/api/pulse").json()["polls"][0]["notes"], [])
        result = post(self.owner, action="decide", id=self.poll, state="Modified", response="Trial week")
        self.assertEqual(result.json()["polls"][0]["counts"], {"Agree": 24, "Neutral": 1})
        self.assertEqual(post(self.author, action="vote", id=self.poll, choice="Agree").status_code, 409)

    def test_deadlines_undo_and_bookmarks(self):
        post(self.owner, action="open", id=self.poll)
        self.assertTrue(Poll.objects.get().deadline > timezone.now() + timedelta(days=6))
        self.assertEqual(post(self.owner, action="open", id=self.poll).status_code, 400)
        post(self.author, action="save", id=self.poll, save=True)
        post(self.author, action="vote", id=self.poll, choice="Disagree")
        post(self.author, action="vote", id=self.poll, choice="")
        self.assertFalse(Vote.objects.exists())
        self.assertFalse(self.other.get("/api/pulse").json()["polls"][0]["saved"])
        Poll.objects.update(deadline=timezone.now())
        self.assertEqual(post(self.other, action="vote", id=self.poll, choice="Agree").status_code, 409)
