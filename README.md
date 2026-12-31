# CamPulse

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.2-092E20?logo=django&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth-3FCF8E?logo=supabase&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-local-003B57?logo=sqlite&logoColor=white)

CamPulse is a campus voting platform where students can review proposed changes, weigh the trade-offs and share their views before a decision is made. Each proposal appears as a swipeable card. Students can vote, explain a concern or suggest an alternative, and administrators can publish the final decision with their reasoning.

[![Try the demo](https://img.shields.io/badge/Try_the_demo-No_account_needed-F4B875?style=for-the-badge)](https://campulse-iiitdm-ak.boomingamity16.chatgpt.site/?demo)

## The Inspiration for Building CamPulse

I started CamPulse after seeing how a change to hostel room allocation affected students at IIITDM Kancheepuram. Rooms were to be assigned at random, and students who wanted to stay with their current roommates had little opportunity to express that preference before the decision was made.

A poll could have shown how many students wanted to keep their roommates, what mattered to those who preferred a fresh allocation and whether a voluntary matching system could work for both groups. I built CamPulse to make that conversation possible while a proposal is still open to change.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/night.webp">
  <img src="public/day.webp" alt="Illustrated view of the IIITDM Kancheepuram entrance, trees and hostel buildings">
</picture>

<p align="center"><em>An original photograph of IIITDM Kancheepuram served as the reference for the daytime and evening campus artwork used in CamPulse.</em></p>

## Try CamPulse

| Experience | What you can do |
| --- | --- |
| [Guest demo](https://campulse-iiitdm-ak.boomingamity16.chatgpt.site/?demo) | Swipe through seven sample polls and view an example decision. Reset or refresh to clear your responses. |
| [Hosted preview](https://campulse-iiitdm-ak.boomingamity16.chatgpt.site/) | Sign in with ChatGPT to participate in shared polls or submit a proposal. |
| [Django application](#run-locally) | Run the code in this repository. Email sign-in uses Supabase Auth and requires a configured email sender for external participants. |

The hosted preview and Django application have separate accounts and databases. Guest votes stay in the browser tab and never contribute to shared results.

## How voting works

Each card pairs a proposed change with a consequence. These examples illustrate the format and do not represent institute policies.

| Proposal | Trade-off |
| --- | --- |
| Let students choose a roommate by mutual consent | Matched pairs give up their choice of hostel block and floor. |
| Keep dinner service open until 10 PM | Breakfast starts at 8 AM so staff have time to rest. |
| Run a weekend shuttle to the station | Each student pays an additional ₹1,000 per semester. |

Swipe right to **agree**, left to **disagree** or up to **stay neutral**. The corresponding arrow keys and on-screen buttons work too. Students can bookmark a proposal, add a reason, suggest an alternative or change their vote before the deadline.

### From proposal to decision

```mermaid
flowchart TD
    P["Student submits a proposal and trade-off"] --> Q{"Administrator review"}
    Q -->|Decline| D["Author receives a private explanation"]
    Q -->|Approve| V["Voting period begins"]
    V --> R["Students vote and suggest alternatives"]
    R --> C["Voting closes"]
    C --> A["Administrator reviews totals and feedback"]
    A --> F["Publish the outcome and explanation"]
    F --> O["Approved, modified or rejected"]
```

Pending and declined proposals are visible only to the author and administrator. Approval starts the voting clock. The administrator can close a poll early, export vote totals as CSV and explain the final outcome. Voting is advisory.

## Architecture

```mermaid
flowchart TD
    UI["React and TypeScript"] --> Mode{"Choose an experience"}
    Mode -->|Demo| Local["Sample polls in browser memory"]
    Mode -->|Sign in| Auth["Django authentication endpoints"]
    Auth <-->|"Request and verify code"| SB["Supabase Auth"]
    SB --> SMTP["SMTP provider delivers email"]
    Auth -->|Verified identity| Session["Django session"]
    Session --> API["Poll API and permission checks"]
    API --> DB[("SQLite locally or PostgreSQL on a server")]
```

Vite builds the frontend. Django and WhiteNoise serve it alongside the API on one origin. Supabase handles identity. Django stores sessions, proposals, votes and bookmarks in the application database.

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

Use Python 3.12 and Node.js 24 with npm. Clone the repository, then create a virtual environment.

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

## Verification

```bash
python manage.py test
python scripts/check_pilot.py
npm run build
```

The Django tests simulate Supabase responses and cover failed codes, CSRF protection, logout, proposal privacy, moderation, deadlines and vote changes. The pilot script submits 25 concurrent votes through Django test clients and checks the final count in a temporary SQLite database. It does not measure email delivery or performance over a campus network.

## Roadmap

- [x] Build a resettable guest deck with illustrated cards, accessible voting controls and light and dark themes.
- [x] Add proposal review, editable votes, private feedback and published decisions.
- [x] Implement Django sessions and Supabase email code verification.
- [ ] Configure external email delivery and deploy the Django application.
- [ ] Run a 20–25 student pilot and collect feedback on mobile usability, login and vote reliability.
- [ ] Introduce institute email verification after the campus eligibility policy is approved.
- [ ] Support separate organizations with independent moderators and polls.

## Credits

[Akshith Kumar Lakkakula](https://github.com/akshithkumarlakkakula-ux) · IIITDM Kancheepuram

[Original project proposal](docs/original-plan.md) · [Google Sans license](public/fonts/OFL.txt) · [Material Symbols license](public/icons/LICENSE.txt) · [Lucide](https://lucide.dev)

## Deployment guide

This example uses Resend for transactional email and Render for the Django service and PostgreSQL database. The guest demo works without these services.

### 1. Configure Supabase email codes

1. In [Resend](https://resend.com/domains), add a domain you control. Add the DNS records Resend provides, wait for verification and create a sending key restricted to that domain.
2. In the [Supabase dashboard](https://supabase.com/dashboard), open your project. Under Authentication, enable email sign-in, confirmation and new user registration.
3. Open **Authentication → Emails → SMTP Settings** and enable custom SMTP. Use a sender address on your verified domain and the sender name **CamPulse**.

| SMTP setting | Value |
| --- | --- |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | Resend sending key, entered only in Supabase |

**Email templates and testing**

1. Copy the HTML from [docs/otp.html](docs/otp.html) into both **Confirm signup** and **Magic Link or OTP**. Keep `{{ .Token }}` in each template so new and returning users receive a numeric code.
2. Check the sending and verification limits before the pilot. Allow room for resends. Test with a new address and then sign out and sign back in with the same address.

[Resend SMTP settings](https://resend.com/docs/send-with-supabase-smtp) · [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)

### 2. Deploy Django on Render

1. Create a PostgreSQL database in the [Render dashboard](https://dashboard.render.com/). Copy its internal connection URL privately. Free Render Postgres databases expire after 30 days. Plan a backup or select longer-term storage before collecting data you need to retain.
2. Select **New → Web Service**, connect the GitHub repository and choose `main`, the Python runtime and the same region as the database. Use the repository root.
3. Set the following environment variables in the service settings. Keep production secrets out of Git and the React build.

| Variable | Value |
| --- | --- |
| `DJANGO_DEBUG` | `0` |
| `DJANGO_SECRET_KEY` | Generate once with `python -c "import secrets; print(secrets.token_urlsafe(64))"` and keep it private. |
| `DJANGO_ALLOWED_HOSTS` | Your assigned hostname without the scheme or slash, for example `campulse-example.onrender.com` |
| `DATABASE_URL` | Render Postgres internal connection URL |
| `SUPABASE_URL` | Project URL from Supabase Connect |
| `SUPABASE_PUBLISHABLE_KEY` | Project publishable key from Supabase API Keys |
| `ADMIN_USER_ID` | Leave blank until the first verified login. |
| `NODE_VERSION` | `24` for the Vite build |

**Build and launch**

1. Set the **build command** to install dependencies and build the UI.

```bash
python -m pip install -r requirements.txt && npm ci && npm run build
```

2. For a single pilot instance, use this **start command**. It runs migrations before Gunicorn accepts requests. Move migrations to a separate release step before scaling to multiple instances.

```bash
python manage.py migrate --noinput && gunicorn campus.wsgi:application --bind 0.0.0.0:$PORT
```

3. Deploy, check the logs and open the HTTPS URL. Confirm the hostname matches `DJANGO_ALLOWED_HOSTS`. Sign in with your own email, then copy your UUID from **Supabase → Authentication → Users** into `ADMIN_USER_ID` on Render. Restart the service. No user is automatically promoted.
4. Submit a test proposal. Open **Explore → Admin → Review pending** and approve it. On another device, sign in as a second user, vote and change the vote. Confirm that one response is counted and that the second account cannot access moderation controls.

[Render Django guide](https://render.com/docs/deploy-django) · [Free service limits](https://render.com/docs/free)
