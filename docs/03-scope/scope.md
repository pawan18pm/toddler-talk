# toddler talk: scope for the first test release

Status: draft for review, 6 Dec 2026. Built from `docs/02-experience/flows/user-flows.md` (decisions 1–40) and `docs/05-build/review-before-build.md`.

## The release

- **Who:** about 5–10 friend families, starting with ours (Sam, Maya 3, Ivy 1).
- **Where:** a website on Vercel (Safari or Chrome, added to the Home Screen). It's also a **portfolio project**. An Android APK is a bonus, only if time allows. No App Store or Google Play.
- **Money:** none. The Plans and subscription screens show, but every plan is simulated and free. A "Test version: no payments" label is always visible in Settings.
- **Goal:** learn whether parents keep asking and keeping answers for 30 days, and whether the questions are good. See `docs/01-strategy/outcomes.md`.

## In scope

| Area | What's included | Flow |
|---|---|---|
| First run | Open the app, Meet the pals, Add your child (one or more), Pick your nudge, Allow alerts, First question, Allow the mic, Record, Keep it, First answer saved, Not right now, Mic is off | 1 |
| Account and paywall | Back it up (Google; the 6-digit email code is deferred), offline at sign-up, Plans (yearly with a 7-day free week, or weekly, both simulated), Leaves without paying, Free week starts | 1 |
| Daily loop | The nudge, Today, Swap, Read aloud, Record (2-minute cap, warning at 1:45), Listen back (keep, redo, tag one or both children, fix the words), Saved, See you tomorrow, Not today, Silent answer, Re-record, Recording interrupted, Saved offline | 2 |
| Several children | One nudge for everyone, Today per child, switch sheet (answered, skipped, waiting), Add a child, pick-one questions for 1–2s, one clip tagged to both | 3 |
| Anniversary re-ask | A year ago today, Same question (last year's clip locked), Record this year, Then and now, Saved as a pair, Snooze, Every year after | 4 |
| Relive and share | Little Book (filters: all, favourites, then and now), Play a memory, favourite, Edit words, Empty Book, offline playback (last 30 days on the phone), Share one memory, Invite family, private link, switch a link off, Grandma's listening page (no app), hearts, Join the family (listen and react only), No longer shared | 5 |
| Subscription (simulated) | Trial day 5 reminder, Your plan, keep yearly or switch to weekly, cancel, Plan carries on, Payment didn't go through (7-day grace), Plan ends, Still yours, Download everything (zip of audio and words), Win-back nudge, Pick up again, Welcome back | 6 |
| Questions and settings | Browse questions by pal for her age band, star them, Ask today; Settings: nudge time, children (edit, change pal, remove), family members (remove), plan, Download everything, sign out, delete account (30-day grace) | 7 |
| Sign in and join | I already have an account, Welcome back, Check your email, partner joins the family, back-up card on Today | 8 |
| Content | The 60-question bank (15 per age band), with the child's name filled in | — |
| Portfolio | A "Try the demo" button with a sample family (no sign-in needed), and a case-study page | — |
| Tester tools | A hidden tester menu: fast-forward the date (for re-asks, trial day 5, win-back), set plan status, seed a year-old answer. An in-app feedback button. | — |

## Not in scope (this release)

- Real payments, prices, RevenueCat or store billing. Prices stay `[YEARLY PRICE]` and `[WEEKLY PRICE]`.
- App Store and Google Play release, an iPhone native build, TestFlight.
- Sign in with Apple (removed from the prototypes until the App Store release), and "Restore purchase" (drawn, but hidden).
- Family reaction alerts (hearts show in the app, with no push).
- A list of every shared link (links are switched off from the memory, or by removing the person).
- The partner managing the plan.
- Family members recording, sharing or inviting. They only listen and react.
- More than 60 questions, user-written questions, or question translations.
- Any feature that isn't in a flow. If something seems missing, it goes to `docs/04-engineering/decisions.md` as a question, not into the build.

## Constraints

- One builder, learning by building.
- Free tiers wherever possible. Step 2 confirms the stack.
- Children's voices are sensitive data: private by default, no public audio, links revocable.
- Version 2 design system only: Unbounded for headings, questions and answers; Figtree for everything else.
