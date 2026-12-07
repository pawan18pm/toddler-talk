# toddler talk

A mobile app that gives a parent one good question a day to ask their young child (ages 1–5), and keeps the child's answer as audio, so it's never lost. A portfolio project, live on Vercel, tested with 5–10 friend families in India.

## Stack and rules
- **Expo (React Native) + Expo Router, TypeScript.** One codebase builds a website (Vercel) and a native Android APK (EAS Build, updates via EAS Update). Stores come later.
- **Supabase (Mumbai):** Auth (Google first, then a 6-digit email code), Postgres with Row Level Security on every table, a private audio bucket, Edge Functions, `pg_cron`. Transcription: Groq Whisper, English only.
- **₹0 budget:** free tiers only. No new service or paid plan without asking.
- Recording, local storage and notifications each have one interface with `.native.ts` and `.web.ts` versions. Screens never check the platform.
- Save on the phone first, then upload. Never delete a local recording until the server confirms.
- Secrets only in Edge Functions and EAS/Vercel/Supabase settings. Nothing secret uses `EXPO_PUBLIC_`. Never commit `.env*` or signing keys.
- Use dates through the shared `now()` helper (the tester menu fast-forwards it).
- No new dependency without a reason logged in `docs/04-engineering/decisions.md`. See the avoid-list in `architecture.md`.
- **Flag anything touching auth, secrets, RLS, storage, share links or personal data for my explicit review** before it's merged.

## Design
- Use only Version 2 components, colours and fonts: **Unbounded** for headings, questions and answers, **Figtree** for everything else. Tokens live in `theme.ts`; no hand-picked colours.
- Keep prices as the placeholders [YEARLY PRICE] and [WEEKLY PRICE].
- No streaks, red badges or guilt copy. Use the child's name, not "she/her", in questions.
- The `.dc.html` files are the source for each artboard. Edit those, not the online canvases, which are the live copies. Keep each canvas folder (with its `canvas.json`) together.

## Scope and non-goals
- In scope: the eight flows in `user-flows.md`, as listed in `docs/03-scope/scope.md`.
- Not now: real payments, App Store and Play Store release, Apple sign-in, family reaction alerts, a list of all shared links, the partner managing the plan.
- **Don't add features outside `scope.md`.** If something seems missing, ask me.

## Where things are
- Brief and outcomes: `docs/01-strategy/` (`metrics.md` for activation and retention)
- Flows and decisions 1–43: `docs/02-experience/flows/user-flows.md`. Stories with acceptance criteria: `docs/02-experience/stories.md`
- Design system: `docs/02-experience/design-system/canvas/` (Version 2 boards only)
- Screens: `prototypes/screens-by-flow/` (ignore the V1-* boards)
- Scope and question bank: `docs/03-scope/`
- Architecture, data model, security checklist, decisions log: `docs/04-engineering/`
- Build plan, session template and **progress tracker** (`progress.md`, the one page the user checks): `docs/05-build/`

## How to work
- Use Plan Mode for every slice, and build only the current slice in `build-plan.md`.
- **Before building a screen, read its flow and match its prototype and the design system.**
- A slice is done only when its "done when" line passes on the live Vercel site in Android Chrome **and** iPhone Safari (APK is a bonus slice; see the portfolio changes in `build-plan.md`), and its security-checklist items are ticked.
- I'm new to code: explain key decisions briefly as you go.

## End of every session
Append what was **built**, **decided** and **assumed** to `docs/04-engineering/decisions.md`, tick `docs/05-build/progress.md`, and update the slice status in `docs/05-build/build-plan.md`. Don't commit or move on until the session's review gates in `progress.md` are ticked.
