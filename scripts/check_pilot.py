"""Exercise the Django API with simultaneous votes, without touching real polls."""
import os
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier
from time import monotonic
from uuid import uuid4

import django


def main():
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    with tempfile.TemporaryDirectory() as directory:
        # File-backed SQLite lets each thread open a separate database connection.
        os.environ.update(DJANGO_SETTINGS_MODULE="campus.settings", DJANGO_DEBUG="1",
                          DJANGO_ALLOWED_HOSTS="testserver", ADMIN_USER_ID=str(uuid4()),
                          DATABASE_URL="")
        from django.conf import settings
        settings.DATABASES["default"]["NAME"] = Path(directory) / "load.sqlite3"
        django.setup()
        from django.core.management import call_command
        from django.db import connections
        from campus.models import Vote
        from campus.tests import PROPOSAL, member, post

        call_command("migrate", verbosity=0)
        owner = member(settings.ADMIN_USER_ID)
        poll = post(owner, **PROPOSAL).json()["polls"][0]["id"]
        post(owner, action="open", id=poll)
        clients = [member() for _ in range(25)]
        start = Barrier(len(clients), timeout=30)

        def vote(client):
            try:
                start.wait()
                response = post(client, action="vote", id=poll, choice="Agree")
                response.close()
                return response.status_code
            finally:
                connections.close_all()

        began = monotonic()
        with ThreadPoolExecutor(max_workers=len(clients)) as pool:
            statuses = list(pool.map(vote, clients))
        count = Vote.objects.filter(poll_id=poll, choice="Agree").count()
        connections.close_all()
        if statuses != [200] * len(clients) or count != len(clients):
            raise RuntimeError(f"Counted {count} votes. HTTP results {statuses}")
        print(f"{count} concurrent votes recorded in {monotonic()-began:.2f}s")


if __name__ == "__main__":
    main()
