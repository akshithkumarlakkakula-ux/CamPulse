# CamPulse

**Structured, verified student feedback on campus rules — before they're finalized, not after.**

CamPulse gives every registered student a fast, swipe-based way to react to proposed campus rules — room allocation policy, mess timings, curfews, and more — and gives the administration a live, aggregated view of student sentiment before a decision is locked in. Administration retains full decision-making authority; CamPulse makes sure they're deciding with real signal instead of guesswork or the loudest voices in a WhatsApp group.

## The problem

Rule changes on campus are frequently announced top-down with no structured channel for feedback. When the 2026 hostel room allocation was randomized without consultation, students who wanted to stay with existing roommates had no formal way to flag this before the policy went live — friction and frustration followed the announcement instead of shaping it. Google Forms exist as a fallback, but response rates are low: forms are slow to fill, easy to ignore, and give administration unstructured, hard-to-aggregate text rather than a clear signal.

## The solution

- **Swipe-to-vote**: each proposed rule appears as a single card. Students swipe or tap to Agree, Disagree, or stay Neutral — a few seconds per rule, not a multi-field form.
- **Verified, anonymous**: one vote per student, tied to college email verification, but individual choices are never exposed — only aggregate sentiment is visible to administration. This keeps participation honest without putting any student's name next to a controversial opinion.
- **Live admin dashboard**: real-time sentiment breakdown per proposal, with drill-down by hostel block/department, so administration can see not just *whether* students disagree but *where* the disagreement is concentrated.
- **Administration keeps authority**: CamPulse is an input tool, not a binding vote — it surfaces informed consensus, it doesn't replace institutional decision-making.

## Tech stack

- **Frontend**: Next.js (React), deployed on Vercel
- **Icons**: lucide-react
- **Backend / data** *(planned)*: Supabase (Postgres) for hashed, anonymized vote storage and realtime dashboard updates
- **Auth** *(planned)*: college-email OTP verification

## Getting started

```bash
git clone https://github.com/<your-username>/CamPulse.git
cd CamPulse
npm install
npm run dev
```
Visit `http://localhost:3000`.

## Roadmap

- [ ] Supabase integration for persistent, anonymized vote storage
- [ ] Real OTP-based email verification
- [ ] Admin authentication and role-based dashboard access
- [ ] Comment/suggestion field attached to each proposal (aggregated, not attributed)
- [ ] Push/email notification when a new rule is posted for voting

## License

MIT
