# toddler talk: build plan

Status: **approved 6 Dec 2026, portfolio changes 6 Dec** (below). Replaces `archive/build-plan-v0-phases.md`.

## Portfolio changes (approved 6 Dec 2026)

This is now a **portfolio project, live on Vercel**. These override anything below that disagrees:
1. **Website first.** Every slice is checked in Android Chrome and iPhone Safari. The **Android APK (EAS Build, EAS Update, signing key) moves to a bonus slice at the end.** Expo stays, so the APK remains possible.
2. **"Try the demo" button** (added at the end of Slice 3): opens a sample family with ready-made answers, so a recruiter can explore without signing in. 🔒 How demo visitors are kept apart (e.g. Supabase anonymous sign-in, one sample family each) is decided in that slice's plan.
3. **Google sign-in only for now.** The 6-digit email code and Brevo are deferred (bonus slice). Screen A.2 isn't built yet.
4. **Portfolio-ready after Slice 3** (new milestone M★): live link + demo. Slices 4–8 are extras, built if time allows.
5. **Slice 9 adds a case-study page:** process, screens and real tester results.

**New Slice 0 order:** A skeleton ✔ · B database ✔ (needs 🔒 review) · **C put it online (GitHub + Vercel)** · **D Google sign-in 🔒** · **E helpers + tester menu**.

**How it works:** the plan is a set of **vertical slices**. Each slice builds one journey end to end (screens, logic and data) and ships to the Android APK and the website before the next one starts. Build only the current slice, in Plan Mode. Use `session-template.md` for every session.

**Sources for every slice:** flows in `docs/02-experience/flows/user-flows.md`, stories and acceptance criteria in `docs/02-experience/stories.md`, screens in `prototypes/screens-by-flow/`, the stack in `docs/04-engineering/architecture.md`, and the tables in `data-model.md`.

**Every slice is "done" only when:**
- its done-when line passes on the **Android APK** and in **iPhone Safari**;
- every acceptance criterion listed passes, plus X1–X6 ("Across every flow" in `stories.md`);
- the security-checklist items it touches are ticked, and every 🔒 change has been shown to you;
- `decisions.md` and the status below are updated.

## Status

| Slice | Journey | Status |
|---|---|---|
| 0 | Foundation | A done, B approved (Y3) and live in Mumbai, C live at toddler-talk-blush.vercel.app, D Google sign-in done on Day 3 (10 Dec). E (helpers + tester menu) is Later. |
| 1 | Flow 1 · First run (core: proves the idea) | Day 1 done on the phone (8 Dec): first-run screens, record and save on the phone. Checked in Android Chrome and iPhone Safari. Day 3 (10 Dec): Back it up with consent, Google sign-in, offline state, back-up reminder; checked on iPhone and a laptop. Pick your nudge and Allow alerts built 11 Dec (web); closed 13 Dec (screens checked on a laptop and iPhone; nudge delivery still to prove before the friend-family test). |
| 2 | Flow 2 · The daily loop | Swap with Undo done on Day 2 (8 Dec). Transcription done 11 Dec (Groq, words after back-up, app-side retries), live and checked on iPhone. Daily nudge (Web Push, `send-nudges` every 15 minutes) built 11 Dec, closed 13 Dec; nudge delivery still to prove before the friend-family test. Listen back is Later. |
| 3 | Flow 5 · Relive and share | Day 2 done (8 Dec): Little Book, Play a memory, favourites, Empty Book, and "Try the demo". Edit words built 11 Dec (with transcription). Sharing, Then & now and the offline cache are Later. |
| 4 | Flow 3 · Several children | Not started |
| 5 | Flow 8 · Sign in and join | Not started |
| 6 | Flow 7 · Questions and settings | Not started |
| 7 | Flow 4 · Anniversary re-ask | Not started |
| 8 | Flow 6 · Subscription (simulated) | Not started |
| 9 | Test release + case study | Case-study page and privacy note live (Day 3, 10 Dec); screenshots and tester results to add. Test release not started. |
| Bonus | Android APK, email code | Not started (only if time allows) |

## Roadmap

| Milestone | After slice | What it means |
|---|---|---|
| **M1 · It works for us** | 2 | Our own family uses it daily on the APK and the website. The recording risk is answered. |
| **M★ · Portfolio-ready** | 3 | Live Vercel link with "Try the demo". |
| **M2 · First friend families** | 3 | 2–3 families can record and share with grandparents. Start measuring activation. |
| **M3 · Full test** | 8 | Every flow is in. Invite all 5–10 families. |
| **M4 · Go/no-go** | 9 + 6 weeks | Day 30 results in `metrics.md`, then the go-to-market and store decision |

## Fast-shipping path (agreed 6 Dec)

- **Ship as we go:** from Slice 0, every change goes live through Vercel (website) and EAS Update (APK). There's no separate "deploy phase".
- **Testers start after Slice 3** (M2), not after Slice 8. Slices 4–8 reach their phones automatically, with no reinstall.
- **Merge small slices** to save sessions: build **4 + 5** together (Several children + Sign in and join), and **7 + 8** together (Anniversary + Subscription).
- **Test on Android while building.** Check iPhone Safari once per slice, before it's marked done.
- **Never cut:** the Slice 1 recording tests and the 🔒 security checks.

Rough time to first friend families: ~4 weeks at 2–3 hours a day, ~2.5 weeks at 5–6 hours, ~2 weeks full-time.

**Order, and why it isn't 1 to 8:** Flow 5 comes third because the Little Book is needed by Flows 3, 4 and 6, and sharing with Grandma is the strongest reason for testers to stay. Flow 4 and Flow 6 come last because they need time to pass and build on everything before them.

---

## Slice 0 · Foundation

- **Flow file:** none (setup for every flow). Read `architecture.md` and `data-model.md` in full.
- **Prototypes:** `TabBar.dc.html`; design system boards `design-system/canvas/Main.dc.html`, `Foundations.dc.html`, `Components.dc.html` (Version 2 only).
- **Build:**
  - Expo app with Expo Router and TypeScript. Tabs: Today, Questions, Book (empty screens).
  - `theme.ts` with the Version 2 tokens. Unbounded + Figtree fonts. The four pals as SVG components. Core components: buttons, chips, question card, tab bar.
  - Supabase project in Mumbai. Migrations for every table in `data-model.md`, with RLS on all of them, and the RLS test suite (a stranger family can't read anything).
  - Seed the 60-question bank.
  - Sign-in plumbing: Google and 6-digit email code on a plain test screen. Custom SMTP (Brevo). 🔒
  - `now()` helper, `events` table writer, hidden tester menu shell.
  - Deploy pipeline: GitHub → Vercel website; EAS Build `preview` APK; EAS Update channel. Choose the permanent Android app ID. Signing key created by EAS, backup downloaded. 🔒
  - `.gitignore` for `.env*` and keystores. `.env.example`.
- **Acceptance criteria:** X4, X5. Security checklist §2 (RLS on every table, private bucket), §4 (secrets), §5 (dependencies).
- **Done when (portfolio version):** the Vercel website opens in Android Chrome and iPhone Safari, shows the tab bar and a sample question card in the right fonts and colours, you can sign in and out with Google, a pushed change appears on the live site, and the RLS tests pass. (APK, EAS and email code: bonus slice.)

## Slice 1 · Flow 1 · First run (core journey)

- **Flow file:** `user-flows.md` §1 (1a main flow, 1b keep it safe)
- **Prototypes:** `Main` (1.1), `F1-02` … `F1-17`
- **Build:**
  - Open the app, Meet the pals, Add your child (with "+ Add another child"), Pick your nudge (and Skip for now), Allow alerts, First question, Not right now.
  - **Recording on both platforms** behind the `Recorder` interface: mic permission, Mic is off, record with a 2-minute cap and 1:45 warning, Keep it?, Redo.
  - `LocalStore` on both platforms: the family, child and first answer saved with no account. First answer saved.
  - Back it up (Google or email code), upload queue, offline state (1.17) with Try again and Do it later. 🔒
  - Plans (simulated), Free week starts, weekly copy, Leaves without paying → reopens on Plans, Play Maya's first answer.
  - Parent consent and privacy note at account creation. 🔒
- **Acceptance criteria:** stories **1.1–1.8** (all ACs).
- **Done when:** a new user on the APK and on iPhone Safari gets from first open to a saved first answer in about a minute with no account; closing and reopening keeps it; after signing in, the answer plays on the other platform under the same account; and an interrupted network during sign-up loses nothing.
- **Risk check (do first):** record a toddler-length clip in a noisy room on the APK, Android Chrome and iPhone Safari, with the screen locking mid-recording, and play each back on the other platforms. Log the results in `decisions.md`.

## Slice 2 · Flow 2 · The daily loop

- **Flow file:** `user-flows.md` §2
- **Prototypes:** `F2-01` … `F2-12`
- **Build:**
  - Daily questions: one per child per day, age band from the birthday, pals rotated through the week, the child's name in the text.
  - Today with read-aloud, Swap (with Undo), Settings gear (goes to a placeholder until Slice 6).
  - Nudges: Android local notifications for the next 7 days; web push from the `pg_cron` job; one nudge a day enforced by `notifications_sent`. Not today.
  - Listen back with tagging and word editing; Saved; See you tomorrow with the week strip (no streaks).
  - Transcription Edge Function (Groq, English) with retries. 🔒
  - Silent answer, Re-record (two takes), Recording interrupted (keep the partial clip), Saved offline with automatic upload later.
- **Acceptance criteria:** stories **2.1–2.5**.
- **Done when:** the nudge arrives at the set time on the APK and on an iPhone with the site on the Home Screen; you can swap, record, fix the words and keep; words appear within about a minute; a phone call mid-recording keeps the clip so far; and an offline save uploads by itself later.

## Slice 3 · Flow 5 · Relive and share

- **Flow file:** `user-flows.md` §5 (5a browse and play, 5b share)
- **Prototypes:** `F5-01` … `F5-11`, `N-12` (T.1 Edit words)
- **Build:**
  - Little Book with week strip, filters (All, Favourites, Then & now), favourite, Play a memory, Edit words, Empty Book.
  - Offline playback cache of the last 30 days, with the offline state for older clips.
  - Share one memory: family circle or private link. Invite family via the share sheet (WhatsApp, text, email) or copy link. Shared, with "Switch this link off". 🔒
  - Grandma's listening page `/l/[token]` on the website, served by an Edge Function; hearts; No longer shared; Join the family (listen and react only). 🔒
  - Queue shares made offline.
- **Acceptance criteria:** stories **5.1–5.4**.
- **Done when:** a shared link opens and plays on a phone with nothing installed; its WhatsApp preview shows only the pal card; a heart appears on the parent's memory; switching the link off shows "no longer shared"; and a joined family member sees only shared memories (proved by an RLS test).

## Slice 4 · Flow 3 · Several children

- **Flow file:** `user-flows.md` §3
- **Prototypes:** `F3-01` … `F3-09`, `F3-04b`
- **Build:**
  - One nudge for all children. Today opens on the child who has waited longest.
  - Switch sheet with answered, skipped and waiting. Add a child (straight to her first question). New child, empty Book.
  - Pick-one questions for 1–2s (choice buttons). One clip tagged to several children, stored once. Age band moves up on the birthday.
- **Acceptance criteria:** stories **3.1–3.5**.
- **Done when:** with Maya (3) and Ivy (1), one nudge covers both; Ivy gets pick-one questions; a clip tagged to both shows in both Books; skipping one child shows "skipped"; and moving Ivy's birthday forward moves her to the next band.

## Slice 5 · Flow 8 · Sign in and join

- **Flow file:** `user-flows.md` §8
- **Prototypes:** `Main` (1.1), `N-13` (A.1), `N-14` (A.2), `N-15` (A.3), `N-16` (2.2b)
- **Build:**
  - I already have an account → Welcome back → Google or email code → Today with the family's Books, skipping Plans if the family has a plan. 🔒
  - Partner invite by email, accepted by an Edge Function; Joined the family. 🔒
  - Back-up card on Today for answers only on the phone.
- **Acceptance criteria:** stories **8.1–8.3**.
- **Done when:** a returning parent on a new phone sees every Book after signing in; a partner invited by email joins as a parent and both see the same switch sheet; and a wrong email can't accept someone else's invite.

## Slice 6 · Flow 7 · Questions and settings

- **Flow file:** `user-flows.md` §7
- **Prototypes:** `N-01` … `N-11`, `N-17` (S.4b)
- **Build:**
  - Questions tab: browse by pal for the child's band, star, Starred, Ask today, empty state.
  - Settings from the gear: nudge time (reschedules nudges), children (edit, change pal, remove with second confirmation), family members (remove → links switched off), plan entry point, Download everything (zip of audio and words), sign out, delete account with 30-day grace and the deletion job. 🔒
  - Nudges-off state with how to turn them on.
- **Acceptance criteria:** stories **7.1–7.6**.
- **Done when:** a starred question becomes today's question; changing the nudge time moves tomorrow's nudge; Download everything produces a zip that plays on a laptop; removing Grandma stops her links; and a deletion scheduled with the date fast-forwarded 30 days removes the rows and the audio files.

## Slice 7 · Flow 4 · Anniversary re-ask

- **Flow file:** `user-flows.md` §4
- **Prototypes:** `F4-01` … `F4-07`
- **Build:**
  - `pg_cron` re-ask job: ★ answers from one year ago replace that day's question, still one nudge; snooze to tomorrow; one re-ask per child when last year's answer was shared.
  - Same question with last year's clip locked; Record this year; Then and now; Saved as a pair; Every year after; Share from the pair.
  - Tester menu: seed a year-old answer and fast-forward the date. 🔒 (tester-only, checked on the server)
- **Acceptance criteria:** stories **4.1–4.2**.
- **Done when:** with a back-dated answer and the date moved a year, the re-ask nudge arrives, snoozing moves it to the next day, last year's clip stays locked until a new answer is kept, and the pair plays both clips.

## Slice 8 · Flow 6 · Subscription (simulated)

- **Flow file:** `user-flows.md` §6
- **Prototypes:** `F6-01` … `F6-09`
- **Build:**
  - Plan clock job (simulated): trial day 5 reminder, Your plan, keep yearly, switch to weekly at period end, cancel.
  - Plan ends: new questions and re-ask recordings pause; Book, playback, export, existing and new share links keep working (decision 39).
  - Still yours, Payment didn't go through (7-day grace), Win-back nudge (30 days later, on a milestone), Pick up again (no second trial), Welcome back.
  - Tester menu: set plan status.
- **Acceptance criteria:** stories **6.1–6.5**.
- **Done when:** every Flow 6 screen can be reached by changing plan status or the date in the tester menu; after the plan ends nothing is lost or locked; and coming back offers no second free week.

## Slice 9 · Test release

- **Flow file:** all. **Prototypes:** all.
- **Build:**
  - Production website on Vercel and a final APK shared by Google Drive link.
  - In-app feedback button (story X6). Privacy note page. 🔒
  - A one-page tester guide: installing the APK, adding the site to the iPhone Home Screen, what to try.
  - Weekly metrics query for `metrics.md`, with the exclusions applied.
  - Full pass of `security-checklist.md`, `npm audit`, and a check that no secrets are in the app bundle. 🔒
- **Acceptance criteria:** X1–X6, and every story in `stories.md` passes on both platforms.
- **Done when:** 5–10 friend families use it for a week with no lost answers, their feedback is collected in one place, and the first weekly metrics report is filled in.
