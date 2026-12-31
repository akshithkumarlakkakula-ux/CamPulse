# CamPulse

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.2-092E20?logo=django&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth-3FCF8E?logo=supabase&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-local-003B57?logo=sqlite&logoColor=white)

**Would you pay ₹1,000 more per semester for a weekend shuttle?**

CamPulse puts the trade-off on the same card as the proposal. Students can vote, explain a concern or suggest an alternative. Administrators review submissions and publish the reasoning behind each decision.

[![Try the demo](https://img.shields.io/badge/Try_the_demo-No_account_needed-F4B875?style=for-the-badge)](https://campulse-iiitdm-ak.boomingamity16.chatgpt.site/?demo)

| Where to start | What happens |
| --- | --- |
| [Public demo](https://campulse-iiitdm-ak.boomingamity16.chatgpt.site/?demo) | Seven sample cards and an example outcome. Reset or refresh to start again. Votes stay in the tab. |
| [Hosted preview](https://campulse-iiitdm-ak.boomingamity16.chatgpt.site/) | Choose the demo or sign in with ChatGPT for shared polls. |
| [Run this repository](#run-locally) | The Django edition uses Supabase email codes. It needs a separate deployment and a configured sender for external email. |

The hosted preview and Django edition have separate accounts and databases.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/night.webp">
  <img src="public/day.webp" alt="Illustration of the campus entrance and hostel buildings at IIITDM Kancheepuram">
</picture>

## Project motivation

CamPulse was inspired by a hostel room allocation decision at IIITDM Kancheepuram. Random allocation created frustration among students who wanted to retain their roommates, and there was no convenient structured way to gather preferences before the policy was finalized.

CamPulse offers a simple participation mechanism for such situations. Its campus-focused prototype covers accommodation, academics, dining, transport, sports and other facilities. The same proposal-and-review workflow could eventually support clubs, workplaces and other organizations.

### What makes CamPulse different?

Each poll presents both the proposed improvement and its cost or consequence.

| Example proposal | Associated trade-off |
| --- | --- |
| Allow students to choose their roommates | Roommate pairs give up their hostel block and floor preference |
| Introduce a weekend shuttle | Every student pays an additional ₹1,000 per semester |
| Extend dinner service until 10 PM | Breakfast starts at 8 AM to allow staff sufficient rest |
| Keep the library open until midnight | The library opens at 9 AM instead of 7 AM during exams |
| Open sports courts at 5 AM | Courts close at 8 PM instead of 10 PM |

These are illustrative proposals included with the application. They do not represent official institute policies.

## Core features

### Student experience

- **Swipe-to-vote** with mouse or touch gestures, keyboard shortcuts and explicit voting buttons.
- **Trade-off cards** with a proposal, an illustrated visual, its consequence and a voting deadline.
- **Informed opinions** through agree, neutral and disagree choices with optional reasons or alternatives.
- **Vote management** with undo and editable responses while a poll remains open.
- **Proposal discovery** through search, categories and bookmarks.
- **Student submissions** with a required question, description, trade-off and voting duration.
- **Activity and decisions** to track saved proposals, voting history, submitted ideas and published outcomes.

| Gesture | Keyboard | Response |
| --- | --- | --- |
| Swipe right | Right arrow | Agree |
| Swipe up | Up arrow | Neutral |
| Swipe left | Left arrow | Disagree |

Warm amber feedback accompanies agreement, while cool blue accompanies disagreement. Google Sans and WebP campus illustrations adapt to the chosen theme. Miscellaneous proposals use a speech-bubble illustration.

### Administration dashboard

- Private moderation queue for every new submission.
- Approve a proposal and open its voting period, or decline it with a reason.
- Inspect aggregated vote counts and written feedback.
- Export voting summaries as CSV files.
- Close a poll and publish an explanation with an Approved, Modified or Rejected outcome.

## How it works

1. A member signs in with an email address and verifies an OTP in the configured standalone application.
2. A member submits a proposal containing a clear trade-off.
3. The proposal remains pending and visible to its author and the administrator.
4. Administrator approval opens voting for the selected duration.
5. Members swipe through active proposals, optionally supplying feedback. They can revise their vote before the deadline.
6. The administrator reviews results and publishes the final decision with an explanation.
7. Members can view the resulting decision and aggregate votes.

```mermaid
flowchart TD
    A["Submit proposal + trade-off"] --> B["Pending review"]
    B --> C{"Administrator review"}
    C -->|Approve| D["Open for voting"]
    C -->|Decline| E["Private decline + reason"]
    D --> F["Agree / Neutral / Disagree"]
    F --> G["Aggregate votes and feedback"]
    G --> H["Publish decision + explanation"]
    H --> I["Approved / Modified / Rejected"]
```

CamPulse supports institutional decision-making. Voting results are advisory, and administrators retain final decision authority.

## Code walkthrough

Follow a single vote through these files.

| File | What to look for |
| --- | --- |
| [main.tsx](src/main.tsx) and [auth.ts](src/auth.ts) | Guest entry, email form, resend timer and CSRF headers |
| [campus/auth.py](campus/auth.py) | Supabase verifies the email code. Django creates a server-side session tied to the verified UUID. |
| [page.tsx](src/page.tsx) and [VoteCard.tsx](src/VoteCard.tsx) | Pointer movement, arrow keys and buttons all lead to the same vote handler. Guest changes stay in React state. |
| [CreatePollForm](src/CreatePollForm.tsx) and [Explore](src/Explore.tsx) | Submit a proposal, search by question and filter by topic |
| [Admin](src/Admin.tsx) and [PollDetails](src/PollDetails.tsx) | Review submissions, inspect totals and publish an outcome |
| [campus/polls.py](campus/polls.py) | Django checks visibility, permissions and deadlines before writing. |
| [campus/models.py](campus/models.py) | A unique constraint on the poll and member prevents duplicate votes. Changing a choice updates the same row. |

One account can cast one vote per poll. Email verification alone cannot establish campus membership or prevent someone from using multiple addresses. Votes are linked to account IDs in storage. The administrator sees totals and comments without voter names. Other participants see totals after closing.

## Run locally

Use Python 3.12 and Node.js 24 with npm. From a terminal in the cloned repository, create a virtual environment.

```bash
git clone https://github.com/akshithkumarlakkakula-ux/CamPulse.git
cd CamPulse
python -m venv .venv
source .venv/bin/activate
cp .env.example .env
python -m pip install -r requirements.txt
npm ci
npm run build
python manage.py migrate
python manage.py runserver
```

On Windows PowerShell use `.venv\Scripts\Activate.ps1` and `Copy-Item .env.example .env` in place of the activation and copy commands. Open [localhost:8000](http://localhost:8000/) and select **Try the demo**. The guest deck works without an email provider. Rebuild after changing frontend files.

Django starts with an empty shared database in `pilot.sqlite3`. It leaves any earlier Express database in `campulse.sqlite` untouched. Back up older installations and plan a separate data import before switching a live group.

## Email sign-in and deployment

1. Enable email sign-in and new users in your Supabase project. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the server environment. Use your own project values when forking. Keep `.env` out of Git.
2. In Auth email templates, put [the code template](docs/otp.html) in both **Magic Link or OTP** and **Confirm signup**. Both templates need `{{ .Token }}` for numeric codes. See the [passwordless email guide](https://supabase.com/docs/guides/auth/auth-email-passwordless).
3. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) with a verified sender before inviting external users. The default sender only reaches project team addresses. Check [Auth limits](https://supabase.com/docs/guides/auth/rate-limits) and sender quotas for initial requests plus resends.
4. Sign in once. Copy your UUID from Supabase Authentication → Users into `ADMIN_USER_ID` and restart Django. A blank setting grants nobody admin access. Use **Explore → Admin → Review pending** to open the first poll.
5. For hosting, run the install, build and migration steps above. Set `DJANGO_DEBUG=0`, a strong random `DJANGO_SECRET_KEY`, and `DJANGO_ALLOWED_HOSTS` to your hostname. Use HTTPS and configure the host to forward the original request scheme correctly. Serve React and the API on the same origin with `gunicorn campus.wsgi:application --bind 0.0.0.0:$PORT`. WhiteNoise serves the built files. Use persistent storage for SQLite or set `DATABASE_URL` to a private PostgreSQL database before running migrations.

## Verification

```bash
python manage.py test
python scripts/check_pilot.py
npm run build
```

The tests simulate Supabase responses for sign-in, failed codes and throttling. They cover CSRF, sign-out, proposal privacy, voting deadlines, moderation and changing a vote. The pilot script submits 25 simultaneous votes using Django test clients and a temporary SQLite database. It skips SMTP and the public network.

Before a campus session, test one new and one returning address on separate devices. Check that both receive a numeric code, that a pending proposal stays private and that the final count matches the participating accounts.

## Roadmap

- Verify campus eligibility once the institute approves an email policy.
- Support separate organizations with independent moderators and polls.
- Collect accessibility and mobile feedback during the campus pilot.

## Credits

[Akshith Kumar Lakkakula](https://github.com/akshithkumarlakkakula-ux) · IIITDM Kancheepuram

[Original project proposal](docs/original-plan.md) · [Google Sans license](public/fonts/OFL.txt) · [Material Symbols license](public/icons/LICENSE.txt) · [Lucide](https://lucide.dev)
