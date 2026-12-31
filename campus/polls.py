from collections import Counter
from datetime import timedelta
from uuid import UUID

from django.conf import settings
from django.db import transaction
from django.db.models import Q
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods

from .auth import error, payload
from .models import Bookmark, Poll, Vote

CATEGORIES = ("Hostel", "Library", "Dining", "Transport", "Academics", "Sports",
              "Campus", "Miscellaneous")
PRIVATE = ("Pending", "Declined")
CHOICES = ("Agree", "Neutral", "Disagree")


def visible(member, admin):
    polls = Poll.objects.all()
    if admin:
        return polls
    return polls.filter(Q(author=member) | ~Q(state__in=PRIVATE))


def field(body, key, limit, optional=False):
    value = body.get(key, "")
    if not isinstance(value, str) or len(value.strip()) > limit:
        raise ValueError(f"Use at most {limit} characters for {key}.")
    if not optional and not value.strip():
        raise ValueError(f"Enter a {key}.")
    return value.strip()


def propose(member, body):
    days = body.get("days")
    if type(days) is not int or not 1 <= days <= 90:
        raise ValueError("Choose a duration between 1 and 90 days.")
    if body.get("category") not in CATEGORIES:
        raise ValueError("Choose a category.")
    Poll.objects.create(
        question=field(body, "question", 110), detail=field(body, "detail", 650),
        tradeoff=field(body, "tradeoff", 115), category=body["category"],
        author=member, duration=days,
    )


def moderate(poll, body, now):
    action = body["action"]
    if action == "open" and poll.state == "Pending":
        poll.state = "Open"
        poll.deadline = now + timedelta(days=poll.duration)
    elif action == "decline" and poll.state == "Pending":
        poll.state = "Declined"
        poll.response = field(body, "response", 400)
    elif (action == "decide" and poll.state == "Open"
          and body.get("state") in ("Approved", "Modified", "Rejected")):
        poll.state = body["state"]
        poll.response = field(body, "response", 400)
        poll.deadline = now
    else:
        raise ValueError("This action is no longer available.")
    poll.save()


@transaction.atomic
def change(member, admin, body):
    action = body.get("action")
    if action == "create":
        return propose(member, body)
    if action not in ("save", "vote", "open", "decline", "decide"):
        raise ValueError("Unknown action.")
    if action not in ("save", "vote") and not admin:
        return error("Only the administrator can review proposals.", 403)

    # A vote and a moderator closing the same poll must see each other in order.
    try:
        poll_id = UUID(str(body.get("id")))
        poll = visible(member, admin).select_for_update().get(pk=poll_id)
    except (ValueError, Poll.DoesNotExist):
        return error("Proposal unavailable.", 404)
    now = timezone.now()
    if action == "save":
        if body.get("save") is True:
            Bookmark.objects.get_or_create(poll=poll, member=member)
        elif body.get("save") is False:
            Bookmark.objects.filter(poll=poll, member=member).delete()
        else:
            raise ValueError("Choose whether to save the poll.")
    elif action == "vote":
        if poll.state != "Open" or poll.deadline <= now:
            return error("Voting is closed.", 409)
        choice = body.get("choice")
        if choice == "":
            Vote.objects.filter(poll=poll, member=member).delete()
        elif choice in CHOICES:
            Vote.objects.update_or_create(
                poll=poll, member=member,
                defaults={"choice": choice, "note": field(body, "note", 400, optional=True)},
            )
        else:
            raise ValueError("Choose agree, neutral or disagree.")
    else:
        moderate(poll, body, now)


def milliseconds(value):
    return int(value.timestamp() * 1000) if value else 0


def snapshot(member, admin):
    now = timezone.now()
    saved = set(Bookmark.objects.filter(member=member).values_list("poll_id", flat=True))
    polls = visible(member, admin).order_by("-created").prefetch_related("vote_set")
    for poll in polls:
        votes = list(poll.vote_set.all())
        mine = next((v for v in votes if v.member == member), None)
        # Hide the running tally so early voters don't steer the rest of the class.
        show_counts = admin or (poll.deadline and poll.deadline <= now)
        yield {
            "id": str(poll.pk), "question": poll.question, "detail": poll.detail,
            "tradeoff": poll.tradeoff, "category": poll.category, "duration": poll.duration,
            "state": poll.state, "response": poll.response, "end": milliseconds(poll.deadline),
            "mine": int(poll.author == member), "saved": str(poll.pk) if poll.pk in saved else "",
            "choice": mine.choice if mine else "", "note": mine.note if mine else "",
            "updated": milliseconds(mine.updated) if mine else 0,
            "counts": Counter(v.choice for v in votes) if show_counts else {},
            "notes": [v.note for v in votes if v.note] if admin else [],
        }


@never_cache
@require_http_methods(["GET", "POST"])
def pulse(request):
    identity = request.session.get("member")
    if not identity:
        return error("Sign in to participate.", 401)
    member = UUID(identity)
    admin = identity == settings.ADMIN_USER_ID
    if request.method == "POST":
        try:
            failure = change(member, admin, payload(request))
        except ValueError as exc:
            return error(str(exc))
        if failure is not None:
            return failure
    return JsonResponse({"polls": list(snapshot(member, admin)), "admin": admin,
                         "name": request.session["email"]})
