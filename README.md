# CamPulse

### Swipe-based campus voting and transparent decision-making

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-5-444444?style=flat&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=flat&logo=sqlite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth-3FCF8E?style=flat&logo=supabase&logoColor=black)
![CSS](https://img.shields.io/badge/CSS-Responsive_UI-663399?style=flat&logo=css&logoColor=white)

CamPulse is a full-stack decision-support platform that lets members of an organization respond to proposed policies through illustrated, swipeable cards. Every proposal includes a benefit and a concrete trade-off, helping participants express informed preferences before administrators finalize a decision.

## Interactive live demo

[![Launch CamPulse](https://img.shields.io/badge/Launch-CamPulse-F4B875?style=for-the-badge&logo=googlechrome&logoColor=black)](https://campulse-iiitdm-ak.boomingamity16.chatgpt.site)

**[Open the CamPulse web application](https://campulse-iiitdm-ak.boomingamity16.chatgpt.site)**

- Swipe through illustrated campus proposals and weigh their trade-offs.
- Explore active polls, submit a proposal, and review voting history.
- Use the administration dashboard to moderate proposals and publish decisions.
- Switch between dark and light themes.

> **Demo access:** The hosted V2 preview is private and requires sign-in with an authorized ChatGPT account. The standalone source in this repository uses Supabase email OTP authentication and can be run independently after configuration. The preview and standalone application maintain separate databases.

<p align="center">
  <img src="public/campus.png" alt="Illustrated campus at twilight used in the CamPulse interface" width="780"/>
</p>

<p align="center"><em>Original campus environment artwork used in the application.</em></p>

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

Warm amber feedback accompanies agreement, while cool blue accompanies disagreement. Black Ops One and EB Garamond typography, locally stored artwork and a persistent dark/light preference form the visual identity.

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

## System architecture

The standalone application uses a React frontend and an Express backend. Supabase handles email identity verification, while SQLite stores application records. The frontend and API are served by the same Node.js application after building.

```mermaid
flowchart TD
    A["React + TypeScript UI"] -->|Email OTP| B["Supabase Auth"]
    B -->|Authenticated session| A
    A -->|Bearer token + API request| C["Express API"]
    C -->|Verify token| B
    C --> D["Authorization + poll validation"]
    D --> E[("SQLite database")]
    E --> F["Aggregated results and member history"]
    F --> A
```

### Technology stack

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React, TypeScript | Components, navigation, forms and interactive voting |
| Build tool | Vite | Frontend bundling and production assets |
| Styling | CSS, local fonts, Material Symbols, Lucide | Responsive layouts, card animations and theme switching |
| Backend | Node.js, Express | HTTP API and application logic |
| Authentication | Supabase Auth | Email OTP and authenticated sessions |
| Database | SQLite via `node:sqlite` | Polls, votes and bookmarks |
| Testing | Node.js test runner | Automated tests with an in-memory database |

### Backend and data design

- **Server-side identity:** The API verifies the Supabase access token and confirmed email before processing an authenticated request.
- **Role-based authorization:** Administrative actions require the configured administrator's verified user ID.
- **One response per account:** A composite primary key on `(poll, member)` prevents duplicate vote records. Updating a choice replaces the existing response.
- **Input validation:** New proposals must provide a non-empty trade-off, valid category and voting duration between 1 and 90 days.
- **Voting deadlines:** Closed or expired polls reject new votes. Approval starts the voting period.
- **Result visibility:** Regular members receive aggregate counts after voting ends. The administrator can inspect counts during the voting period.
- **Data refresh:** The interface refreshes application data periodically.

### Database schema

```mermaid
erDiagram
    POLLS ||--o{ VOTES : receives
    POLLS ||--o{ SAVES : bookmarked
    POLLS {
        text id PK
        text question
        text category
        text tradeoff
        text state
        integer end
        text author
        text response
    }
    VOTES {
        text poll PK
        text member PK
        text choice
        text note
        integer updated
    }
    SAVES {
        text poll PK
        text member PK
    }
```

The diagram shows logical relationships. Member IDs come from Supabase Auth, and the standalone database uses composite keys for votes and bookmarks.

### API overview

The application exposes an authenticated `/api/pulse` endpoint.

| Method / action | Purpose | Access |
| --- | --- | --- |
| GET | Retrieve accessible proposals, own responses and permitted results | Authenticated member |
| POST `create` | Submit a proposal for review | Authenticated member |
| POST `vote` | Record, update or remove an open-poll vote | Authenticated member |
| POST `save` | Add or remove a bookmark | Authenticated member |
| POST `open` | Approve and open a proposal | Administrator |
| POST `decline` | Decline a pending proposal with a reason | Administrator |
| POST `decide` | Publish the final outcome and explanation | Administrator |

Every API call requires a valid bearer token. Pending and declined submissions are restricted to their author and the administrator. Votes are linked to user IDs in storage, so the application provides confidential voting rather than cryptographic anonymity. Written feedback can contain identifying details.

## Repository structure

```text
CamPulse/
├── src/
│   ├── main.tsx           # Entry point and email OTP sign-in
│   ├── auth.ts            # Supabase client and authenticated requests
│   ├── page.tsx           # Voting, history, proposals and admin interface
│   ├── globals.css        # Themes, typography and responsive styling
│   └── sample.ts          # Illustrative campus proposals
├── backend/
│   ├── database.ts        # SQLite schema and database initialization
│   └── pulse.ts           # Poll lifecycle, authorization and voting logic
├── public/                # Campus artwork, card illustrations, fonts and icons
├── tests/
│   └── moderation.test.ts # Automated moderation and voting tests
├── docs/
│   └── original-plan.md   # Initial project proposal
├── server.ts              # Express server
├── .env.example           # Environment configuration template
├── package.json
└── README.md
```

## Getting started

### Prerequisites

- Node.js 24 (recommended) and npm
- Git
- A Supabase project with email authentication enabled
- An SMTP provider for delivering OTP emails beyond the Supabase project team

### 1. Clone and install

```bash
git clone https://github.com/akshithkumarlakkakula-ux/CamPulse.git
cd CamPulse
npm ci
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in the values from your Supabase project.

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
ADMIN_USER_ID=
PORT=3000
```

Only use the publishable key in the frontend environment. Keep secret keys, credentials and the local database out of version control.

### 3. Configure email OTP

1. Enable the email provider and account signups in Supabase Auth.
2. Edit the Magic Link email template to display the OTP using `{{ .Token }}`.
3. Configure custom SMTP for delivery to users outside your project team.
4. Build and run the app, then sign in with an email address you own.

References — [Supabase passwordless email sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless) and [custom SMTP configuration](https://supabase.com/docs/guides/auth/auth-smtp).

### 4. Build and launch

```bash
npm run build
npm start
```

Open **[http://localhost:3000](http://localhost:3000)**.

The backend initializes `campulse.sqlite` automatically and seeds seven illustrative proposals. No separate database installation is needed.

### 5. Enable administrator access

Sign in once using email OTP. Find your verified user's UUID under **Authentication → Users** in Supabase, set `ADMIN_USER_ID` in `.env`, and restart the server. With an empty administrator ID, all accounts remain regular members.

For remote deployment, use a Node.js-compatible host with a persistent writable disk and HTTPS. A static frontend host alone cannot run the Express API. Rebuild after changing frontend environment settings.

## Testing

```bash
npm test
npm run build
```

The V2 implementation includes five automated test cases covering the following scenarios.

| Test scenario | Expected behavior |
| --- | --- |
| Sample proposal validation | Every starter proposal includes a trade-off |
| Missing trade-off | Submission is rejected |
| Pending poll privacy | Other members cannot access or vote on unapproved submissions |
| Approval and vote updates | Approval starts the deadline and a changed vote replaces the original |
| Proposal rejection | A decline reason is required and declined submissions remain private |

Tests use an isolated SQLite database in memory and do not require a Supabase account. End-to-end email delivery requires a configured Supabase project and SMTP service.

## Current status and roadmap

**Version 2.0** implements the swipe interface, required trade-offs, persistent voting, administration review, published decisions and configurable standalone email OTP authentication.

- [x] Responsive illustrated cards with light and dark mode
- [x] Mandatory trade-offs and optional feedback
- [x] Persistent voting and duplicate-response prevention
- [x] Private proposal moderation
- [x] Aggregate results and CSV export
- [x] Email OTP implementation for standalone deployment
- [x] Automated backend tests
- [ ] Public recruiter demonstration with isolated example data
- [ ] Institutional email-domain and eligible-member verification
- [ ] Multiple organizations with isolated data and administrator roles
- [ ] Advanced participation analytics and notification delivery
- [ ] NLP-assisted grouping of repeated feedback themes

The project is a functional pilot. Institutional participation, production email delivery and scalability testing remain future work.

## Credits

**Akshith Kumar Lakkakula** · B.Tech, Electronics and Communication Engineering · IIITDM Kancheepuram

[GitHub profile](https://github.com/akshithkumarlakkakula-ux)

- Black Ops One and EB Garamond are distributed with their SIL Open Font License notices in `public/fonts/`.
- Google Material Symbols are provided with their Apache 2.0 license in `public/icons/`.
- Lucide supplies additional interface icons.
- The [original project proposal](docs/original-plan.md) records the problem statement and planned direction.
