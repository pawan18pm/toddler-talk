# toddler talk: progress tracker

**This is the one page to check.** Tick boxes as things finish. Claude updates it at the end of every session, and you confirm the review boxes.

- `build-plan.md` = *what* each slice builds (the plan; rarely changes).
- `progress.md` (this file) = *where we are* (changes every session).
- `decisions.md` = *why* (a log of what was built, decided and assumed).

---

## 0. The 3-day portfolio (do this first)

The simple plan, with every screen's tasks: [toddler talk · Build plan](https://claude.ai/artifact/Q67X3nPNWYeHdxwUyA4MBw). Everything not in Days 1–3 waits in its **Later** list.

| Day | You'll be able to… | Done |
|---|---|---|
| 1 · It's live, and it records | Open the live link, record your daughter's answer, reopen and hear it | [x] (Android Chrome and iPhone Safari, 8 Dec) |
| 2 · Little Book and demo | Browse and play answers; a friend taps "Try the demo" with no sign-in | [x] (live, checked on your phone, 8 Dec) |
| 3 · Accounts and story 🔒 | Sign in with Google on two phones and hear the same answer; case-study page live | [ ] |

**Live link:** https://toddler-talk-blush.vercel.app (every push to `main` updates it).

Day 1 progress:
- [x] Put it online: GitHub repo, Vercel, security headers, phone-width view on laptops (7 Dec)
- [x] First-run screens and recording: built 7 Dec; rules-checker passed; you recorded and heard it on the live link in Android Chrome and iPhone Safari, 8 Dec

Day 2 progress:
- [x] GATE 1: plan approved (demo voices: recorded clips; week strip under the Book title)
- [x] Built: Little Book, Play a memory, Swap with Undo, Try the demo (in memory only), 8 demo clips
- [x] Claude's checks: rules-checker, typecheck, lint, 21/21 tests, web build
- [x] GATE 2: you tested on the live site: "Everything works", 8 Dec (after fixes for short screens and Add your child)
- [x] GATE 3 🔒: you approved how the demo is kept apart, 8 Dec
- [x] Committed and live

Day 3 progress (10 Dec):
- [x] GATE 3 🔒: access rules approved, 10 Dec (Y3)
- [x] 🔒 Parent consent and privacy note at account creation: wording approved 10 Dec; built on Back it up (unticked box, Continue stays grey until ticked) and at `/privacy`. Final sign-off is part of GATE 3 below. Contact email still a placeholder (fill before testers).
- [x] Database online in Mumbai (3 migrations + 60 questions pushed, 10 Dec); signed-out visitors can't read any table or audio
- [x] Google sign-in, cloud back-up, case-study page: built and checked (typecheck, lint, 33 tests, back-up test on local Supabase, rules-checker) and live 10 Dec; live table permissions fixed the same day
- [x] GATE 2: signed in with Google on iPhone and a laptop; the same answers play on both (10 Dec)
- [x] GATE 3 🔒: you approved sign-in, consent, back-up and what's on the server, 10 Dec
- [x] Committed and live. Open: privacy contact email (fill before testers); pgTAP checks not run on live (not installed there)

Next after Day 3 (decided 11 Dec; replaces the 8 Dec Questions-tab choice):
- [x] 1. Transcription (AI): Groq speech-to-text, English only, consent-covered 🔒 (done 11 Dec)
  - [x] GATE 1: plan approved, with Edit words, and consent wording updated without a re-ask (11 Dec)
  - [x] Built: `transcribe` server function, words in back-up, Play a memory states, Edit words, privacy note v2026-12-11
  - [x] Claude's checks: typecheck, lint, 45 tests (12 new), web build, screens checked in the browser pane
  - [x] Y8 (you): Groq key with Zero Data Retention on, set in Supabase secrets (11 Dec). Function deployed (`--use-api`); it refuses calls without a real sign-in. App code pushed for the phone test.
  - [x] GATE 2 (11 Dec, iPhone Safari, live site): words appeared for every backed-up answer and matched what Arjun said; Edit words saved. Skipped by choice: the silent-clip check on a phone (one question a day; covered by tests and the browser preview, try it on a later day) and the edit-on-a-second-device check (the laptop holds its own separate family). Android Chrome: checked by you, 11 Dec.
  - [x] GATE 3 🔒: you approved audio to Groq (ZDR on), the secret key, the function acting as the parent, its own sign-in check, and privacy note v2026-12-11 (11 Dec)
  - [x] Committed and live. Open: try a silent clip on a later day
- [x] 2. Daily reminder: Pick your nudge, Allow alerts, one nudge a day 🔒 (built 11 Dec, closed 13 Dec by your decision)
  - [x] GATE 1: plan approved (11 Dec): phone uploads 7 days of questions, nudges start at back-up, only S.2 Nudge time, "Add to Home Screen" tip on plain iPhone Safari
  - [x] Built: Pick your nudge, Allow alerts (browser prompt), S.2 Nudge time from the gear, service worker and Home Screen manifest, nudge back-up, `send-nudges` function, 15-minute cron job, privacy note v2026-12-11.2
  - [x] Claude's checks: typecheck, lint, 70 tests (25 new), 145 database checks, web build, no secrets in the bundle, screens checked in the browser pane
  - [x] Y9 (you, 12 Dec): VAPID keys and cron secret in Supabase secrets, Vault and Vercel. Then (Claude, with your OK): migration pushed to live, `send-nudges` deployed (`--use-api`); calls without the secret get 401. App code pushed for the phone test.
  - [x] GATE 2 (you, 13 Dec): closed by your decision after testing the screens on a laptop and iPhone; Android testing stopped. Fixes from testing: Save stays on the page and only shows "✓ set" once the server confirms; a back-up running during Save no longer overwrites the new time. **Not yet proven:** a nudge actually arriving. On 13 Dec the server had no phone signed up for alerts and had sent no nudge. Re-check before the friend-family test (item 3). iPhone not tested end to end: its Home Screen app holds a second, unlinked family (Abhi).
  - [x] GATE 3 🔒 (approved by you, 13 Dec): service role key in `send-nudges`, cron secret, VAPID keys, push addresses and week of questions on the server, child's name on the lock screen, `web-push` dependency, privacy note v2026-12-11.2
  - [x] Committed and live (13 Dec)
- [ ] 3. Friend-family test (5–10 families, 1–2 weeks), measured with `metrics.md`. Before it: privacy contact email and a simple delete-account option 🔒
- [ ] 4. Finish the case study: screenshots, tester results, what was cut and why
- Maybe, if time allows: sharing, Questions tab
- Deliberately cut (to explain in the case study): simulated subscription, several children, anniversary re-ask, full Settings, tester tools, APK

---

## 1. The words we use

| Word | Means | Example |
|---|---|---|
| **Slice** | One complete journey, built end to end (screens + logic + data), that works on its own | Slice 1 = First run: open the app → record → saved → backed up |
| **Session** | One sitting of work inside a slice, with one clear goal. Ends with a commit. | Slice 0, Session A = app skeleton and design system |
| **Review gate** | A point where work stops until you look and say "ok" | "Check Today on your phone" |
| 🔒 | Touches sign-in, secrets or family data. Always needs your explicit OK. | Database access rules |

**Why slices:** after each slice you have something real to try on your phone. You never wait months for "everything" to work at once, and a problem shows up early, while it's cheap to fix.

---

## 2. How every session runs (the loop)

```
1. PLAN      Claude writes a short plan for this session only (Plan Mode)
             ▶ GATE 1: you approve the plan, or change it
2. BUILD     Claude builds only what the plan says
3. CHECK     Claude runs its own checks (typecheck, lint, tests, web build)
4. YOU TEST  You try it on your phone, and send one message with everything you noticed
             ▶ GATE 2: you say "looks right", or list fixes
5. 🔒 REVIEW Only if the session touched sign-in, secrets or data: Claude explains it in plain words
             ▶ GATE 3: you approve
6. SAVE      Claude logs it in decisions.md, ticks this page, and commits
```

**Nothing moves to the next session until its gates are ticked.**

---

## 3. Rules to keep token use low and avoid building extras

- [ ] **One session = one goal.** Start a **new chat** for each session. Don't continue a long one. This page, `CLAUDE.md` and `decisions.md` carry the memory.
- [ ] Open each new chat with the "Start" block from `session-template.md`.
- [ ] **Claude reads only today's files:** the slice's flow section, its stories, and today's prototype screens.
- [ ] **No parallel sessions or subagents** unless you ask for them.
- [ ] **Nothing outside `scope.md`.** If something seems missing, Claude asks. It doesn't build it.
- [ ] **You test and report in one message,** so there's no back-and-forth.
- [ ] Short plans, short end notes.

---

## 4. Your to-do list (things only you can do)

| # | To do | Needed before | Done |
|---|---|---|---|
| Y1 | Set your git identity (`git config --global user.name` / `user.email`) | Any commit | [x] |
| Y2 | Install **Expo Go** on your Android phone, run `npx expo start`, check Today against prototype 2.2 | Closing Session A | [x] (checked on the live site in Android Chrome instead, 7 Dec) |
| Y3 | 🔒 Read the plain-English access rules from Session B, and approve or ask questions | Closing Session B | [x] (approved 10 Dec; parent consent note added to Day 3) |
| Y4 | Install **Docker Desktop** (free), so the database can be tested for real | Closing Session B | [x] (engine 29.10.1 running, 10 Dec) |
| Y5 | Create free **GitHub** and **Vercel** accounts (sign in to Vercel with GitHub) | Session C | [x] |
| Y6 | Create a free **Supabase** account and a project in **Mumbai** | Session D | [x] (project `toddler-talk`, ap-south-1, 10 Dec) |
| Y7 | Create a free **Google Cloud** OAuth client (Claude guides you) | Session D | [x] (Google enabled in Supabase; sign-in hands off to Google correctly, 10 Dec) |
| Y8 | 🔒 Create a free **Groq** account and API key; turn on **Zero Data Retention** (Settings → Data Controls); run `npx supabase secrets set GROQ_API_KEY=…` yourself | Transcription GATE 2 | [x] (11 Dec) |
| — | ~~Brevo, Expo account, Android app ID, signing key~~ → moved to the bonus APK slice | Bonus | — |

---

## 5. Slice 0 · Foundation: session by session

### Session A · App skeleton and design system
- [x] Built: Expo app, tabs (Today, Questions, Book), Version 2 tokens, fonts, four pals, buttons, question card, tab bar
- [x] Claude's checks: typecheck ✔ lint ✔ web build ✔
- [x] GATE 2: you checked Today on your phone against prototype 2.2 (Y2), on the live site, 7 Dec
- [x] Committed

### Session B · Database: tables, access rules, questions 🔒
- [x] Built (in a separate session): 16 tables, access rules on all 16, private audio storage, 60 questions, 143 automated checks
- [x] Checks passed on a stand-in database (143 of 143)
- [ ] Run for real with Docker: `npx supabase start`, `db reset`, `test db` (Y4)
- [x] GATE 3: you approved the access rules (Y3), 10 Dec
- [ ] Committed

### Session C · Put it online (GitHub + Vercel) 🔒 · Sonnet
- [x] GATE 1: plan approved
- [x] Built: private GitHub repo, Vercel project, `vercel.json` (one-page app + security headers), phone-width view on laptops; GitHub secret scanning and Dependabot on
- [x] GATE 2: you opened the live link on your phone (Android Chrome or iPhone Safari): "looks right", 7 Dec.
- [x] GATE 3: no secrets in the repo. Claude's scan of all 186 files found none; you confirmed, 7 Dec.
- [x] Committed

### Session D · Google sign-in 🔒 · Opus
- [ ] GATE 1: plan approved
- [ ] Built: Supabase connection, a test sign-in screen with Google
- [ ] Claude's checks
- [ ] GATE 2: you signed in and out on the live site
- [ ] GATE 3: you approved how sign-ins and keys are stored
- [ ] Committed

### Session E · Helpers and tester menu · Sonnet
- [ ] GATE 1: plan approved
- [ ] Built: `now()` date helper, events logger, hidden tester menu, empty recorder, storage and notification parts for Slice 1
- [ ] Claude's checks (including first unit tests)
- [ ] GATE 2: you opened the tester menu on the live site
- [ ] Committed

### Slice 0 done when
- [ ] Every box above is ticked
- [ ] The "done when" line in `build-plan.md` passes

---

## 6. All slices at a glance

| Slice | Journey | You'll be able to… | Status |
|---|---|---|---|
| 0 | Foundation | Open the live website and sign in with Google | 🟡 In progress (A built, B built, C live, D–E to do) |
| 1 | First run | Record and keep your child's first answer, back it up | ⚪ Not started |
| 2 | Daily loop | Get the daily nudge, swap, record, keep | ⚪ |
| 3 | Relive and share | Play memories, and send one to Grandma | ⚪ |
| 4 | Several children | Ask Maya and Ivy their own questions | ⚪ |
| 5 | Sign in and join | Sign in on a new phone, and invite your partner | ⚪ |
| 6 | Questions and settings | Star questions, change settings, export, delete | ⚪ |
| 7 | Anniversary | Hear then-and-now a year on (tested with the date moved) | ⚪ |
| 8 | Subscription | Trial, cancel, come back (simulated) | ⚪ |
| 9 | Test release + case study | Hand it to 5–10 friend families, write the case study | ⚪ |
| Bonus | Android APK, email code | Install it as an Android app | ⚪ only if time allows |

**Milestones:** M1 after Slice 2 (works for your family) · **M★ after Slice 3: portfolio-ready (live link + "Try the demo")** · M2 after Slice 3 (first 2–3 families) · M3 after Slice 8 (full test) · M4 six weeks after Slice 9 (go/no-go).

---

## 7. Which model, and how many tokens

**Rule: one session = one new chat.** Pick the model in the app's model menu *before* you paste the Start block.

| Model | Use it for | Cost |
|---|---|---|
| **Sonnet** (default) | Most screens and journeys | Medium |
| **Opus** | 🔒 sign-in, recording, offline saving, notifications, demo security | High: only when it matters |
| **Haiku** | Ticking this tracker, small text or doc edits | Low |

| Block | Sessions | Model | Token use |
|---|---|---|---|
| Slice 0 · C, D, E | 3 | Sonnet, **Opus for D** | Low |
| Slices 1 + 2 (record, daily loop) | 8–10 | **Opus for recording/offline**, Sonnet for screens | **Highest** |
| Slice 3 + demo ★ | 4–5 | Sonnet, Opus for the demo's 🔒 part | Medium |
| Slices 4–8 (extras) | 8–10 | Sonnet | Medium |
| Slice 9 + case study | 2 | Sonnet, Haiku for docs | Low |
