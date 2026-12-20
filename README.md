# CamPulse

Students can weigh in on a campus proposal before a decision is made. Each card presents a question, an illustration and the trade-off. A weekend shuttle, for example, would cost every student ₹1,000 per semester. All seven starter proposals are illustrative.

## Voting and review

- Swipe left to disagree, up for neutral or right to agree. Arrow keys and buttons work too.
- Submit a proposal in Explore. The trade-off is required. Follow its status under Activity → My ideas.
- Every submission starts in a private queue, including an administrator's. The administrator can approve it or decline with a reason. Approval starts the voting period.
- Each verified account has one editable response per open poll. Admins see totals and unattributed comments. Votes are linked to account IDs in storage. Free text may identify the author.
- The admin can close a poll with an explanation. Students can then read the decision and see totals.

## Local setup

Use Node 24 and npm. Run these commands from the project root.

```sh
npm ci
npm test
```

1. Copy .env.example to .env and fill in the Supabase URL and **publishable** key. Never put a secret or service role key in a VITE variable.
2. Enable email sign-in and new signups. Put `{{ .Token }}` in the Supabase Magic Link email template. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) for recipients outside the project team. Use the [email OTP guide](https://supabase.com/docs/guides/auth/auth-email-passwordless) to test delivery.
3. Run the commands below and visit http://localhost:3000. Enter an email you own and verify the code. No college domain is required.
4. In Supabase Authentication → Users, copy your verified account UUID into ADMIN_USER_ID in .env. Restart the server. An empty setting leaves all users as members.

```sh
npm run build
npm start
```

Rebuild after changing frontend settings. Use a persistent writable disk for campulse.sqlite and HTTPS for remote access. A static host alone cannot run the API.

## Code map

| File | Purpose |
| --- | --- |
| src/main.tsx and src/auth.ts | Supabase email codes and authenticated requests |
| src/page.tsx | React deck, history, submissions, reviews and charts |
| src/globals.css | Responsive themes, swipe feedback and local fonts |
| server.ts | Express API, verified identity and administrator check |
| backend/pulse.ts | Voting, approval and reporting rules |
| backend/database.ts | SQLite schema and composite vote key |
| tests/moderation.test.ts | Isolated tests using an in-memory database |

This standalone edition shares the private pilot's interface. It uses its own SQLite database and Supabase Auth. Pilot votes stay separate.

Black Ops One and EB Garamond include their OFL licenses in public/fonts. Swipe, gavel and thumb icons are Google Material Symbols under Apache 2.0. The [original project notes](docs/original-plan.md) describe the initial concept.
