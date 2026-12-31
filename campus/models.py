import uuid

from django.db import models


class Poll(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    author = models.UUIDField()
    question = models.CharField(max_length=110)
    detail = models.CharField(max_length=650)
    tradeoff = models.CharField(max_length=115)
    category = models.CharField(max_length=32)
    duration = models.PositiveSmallIntegerField()
    state = models.CharField(max_length=16, default="Pending")
    response = models.CharField(max_length=400, blank=True)
    created = models.DateTimeField(auto_now_add=True)
    # A student gets the full voting period even if moderation takes a few days.
    deadline = models.DateTimeField(null=True)


class Vote(models.Model):
    poll = models.ForeignKey(Poll, on_delete=models.CASCADE)
    member = models.UUIDField()
    choice = models.CharField(max_length=8)
    note = models.CharField(max_length=400, blank=True)
    updated = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["poll", "member"], name="one_vote")]


class Bookmark(models.Model):
    poll = models.ForeignKey(Poll, on_delete=models.CASCADE)
    member = models.UUIDField()

    class Meta:
        constraints = [models.UniqueConstraint(fields=["poll", "member"], name="one_save")]
