# toddler talk: decisions log

Append at the end of every session: what was **built**, **decided** and **assumed**. Newest at the bottom. Product decisions 1–40 live in `docs/02-experience/flows/user-flows.md`.

## 6 Dec 2026: organise and architecture draft

**Built**
- Moved all files into `docs/01-05`, `prototypes/`, `src/`. Git repo initialised. Changes staged, not committed (no git identity set).
- Prototype fixes: 2.2 gear, 2.2b read-aloud, S.4 pal copy and Remove button, new 3.4b and S.4b, Sam and Alex roles.
- Drafted `scope.md`, `stories.md`, `outcomes.md`, `architecture.md`, `data-model.md`, `security-checklist.md`.

**Decided**
- All six flows (plus 7 Questions and settings, 8 Sign in and join) are in the first test release. Flows 4 and 6 are real. A tester menu fast-forwards time.
- Review recommendations accepted: decisions 22–40 in `user-flows.md`.
- Users: 10–20 testers in India, then go-to-market. ₹0 budget, free tiers only. Hosting: Vercel + Supabase.
- **App framework: Expo (React Native).** One codebase builds a native Android APK (EAS Build, updates via EAS Update) and a website on Vercel. Chosen over Next.js because recording is the core of the product, Android gets native recording and notifications, and the App Store and Play Store are planned. Decision 23 (web + APK) unchanged.
- **Transcription: Groq Whisper (free tier), English only.** Approved 6 Dec. The privacy note names Groq. Alternatives considered: Gemini free tier (its free-tier terms let Google use the data to improve its products, so it's worse for children's voices), on-device Whisper (most private, but slower on low-end phones and needs a separate web version), Deepgram or AssemblyAI (free credits, then paid), no transcription (parent types the words).

- **Architecture, data model and security checklist approved.**
- Sign-in: Google first, then a 6-digit email code (no magic link). Screens A.1 and A.2 updated. Decision 41.
- Android signing key: EAS manages it; backup in a password manager or private Drive plus one offline copy; uploaded to Play App Signing later so testers can update from the Play Store.

**Assumed (to confirm)**
- The permanent Android app ID is chosen in Slice 0 (e.g. `com.yourname.toddlertalk`).

## 6 Dec 2026: CLAUDE.md, build plan and metrics

**Built**
- `CLAUDE.md` rewritten (one page). `build-plan.md` (slices 0–9 with roadmap M1–M4), `session-template.md`, `metrics.md`.

**Decided**
- Build plan, metrics and session template approved. Slice order: 0 Foundation, 1 First run, 2 Daily loop, 3 Relive and share, 4 Several children, 5 Sign in and join, 6 Questions and settings, 7 Anniversary, 8 Subscription, 9 Test release.
- Activation, Day 7 (week 2) and Day 30 (week 5) as defined in `metrics.md`.

**Assumed (to confirm)**
- Nothing new.

## 6 Dec 2026: Slice 0, Session A (app skeleton and design system)

**Built**
- Expo SDK 58 app (Expo Router, TypeScript) in the repo root. Screens live in `src/app/`.
- `src/theme/theme.ts`: Version 2 colours, radii, sizes, spacing, fonts (one family per weight) and type scale.
- `src/pals/Pal.tsx`: Bloop, Tri, Squish and Arch drawn from the prototype SVGs.
- `src/components/`: `ui.tsx` (AppText, Button, IconButton, Chip), `QuestionCard.tsx`, `TabBar.tsx`, `icons.tsx`.
- Tabs Today / Questions / Book with our own tab bar (`expo-router/ui` headless tabs, so it looks the same on Android and web). Today shows prototype 2.2 with sample data.
- `.env.example`, `.gitignore` (adds `.env*`, keystores, `credentials.json`), `.claude/launch.json` for the web preview.
- Typecheck, lint and `expo export --platform web` all pass.

**Decided**
- Removed template packages we don't use: `@expo/ui`, `expo-glass-effect`, `expo-symbols`, `expo-device`, `expo-image`.
- Added: `@expo-google-fonts/unbounded`, `@expo-google-fonts/figtree` (fonts bundled for offline), `react-native-svg` (pals and icons). `expo lint` added `eslint` + `eslint-config-expo` (dev only).
- Web output is `single` (one-page app), matching the Vercel plan.
- `npm audit`: 3 moderate warnings in `minimatch`, used only by Expo's build tooling. The suggested fix downgrades Expo to SDK 52, so not applied. Recheck on the next Expo update.
- Kept the template's `AGENTS.md` (Expo's guidance for AI tools: always use `npx expo install`, check versioned docs).

**Assumed (to confirm)**
- Today's layout matches prototype 2.2. Not yet checked by eye on a phone (the browser preview was blocked by a site check).

## 6 Dec 2026: portfolio changes

**Built**
- Docs only: `build-plan.md`, `scope.md`, `progress.md`, `session-template.md`, `CLAUDE.md`.

**Decided**
- toddler talk is now a **portfolio project, live on Vercel**. Website first; the Android APK (EAS, signing key) and the 6-digit email code (Brevo) move to a bonus slice.
- Google sign-in only for now.
- New: "Try the demo" button with a sample family (end of Slice 3), and a case-study page (Slice 9). Added to `scope.md`.
- Portfolio-ready milestone (M★) after Slice 3.
- New Slice 0 order: C put it online, D Google sign-in, E helpers.
- Model per session written into `progress.md` §7: Sonnet by default, Opus for 🔒 and recording, Haiku for docs.

**Assumed (to confirm)**
- How demo visitors are kept apart (e.g. Supabase anonymous sign-in) is decided in Slice 3's plan, as a 🔒 item.

## 7 Dec 2026: 3-day portfolio plan

**Built**
- A plain-English build plan doc, modelled on a reference plan: [toddler talk · Build plan](https://claude.ai/artifact/Q67X3nPNWYeHdxwUyA4MBw). Stack, architecture diagram, what the app keeps, core logic, style tokens, Days 1–3 with each screen's tasks and prototype, and a Later list covering every other Version 2 screen.
- `progress.md`: new section 0 with Days 1–3.

**Decided**
- Portfolio in 3 days. Day 1: live on Vercel, first-run screens, record and save on the phone. Day 2: Little Book, Swap, "Try the demo". Day 3: Google sign-in, cloud back-up, case-study page.
- Everything else (sharing, transcription, nudges, several children, settings, anniversary, subscription, tester tools, APK, email code) moves to Later, in that order. Stack, scope and `build-plan.md` unchanged.

**Assumed (to confirm)**
- 🔒 The demo family is built into the app and never touches the server. This replaces the open question about anonymous sign-in for demo visitors.
- Demo voices, case-study results before testing, and the site address are open questions in the doc.

## 7 Dec 2026: Day 1, put it online (Slice 0, Session C)

**Built**
- First commit (186 files) on `main`, pushed to the private repo `github.com/pawan18pm/toddler-talk`. A secret scan before the first save found nothing; `.env.example` holds empty values only.
- `vercel.json`: builds with `npx expo export --platform web`, publishes `dist`, sends every address to `index.html`, and sets security headers (Content Security Policy, nosniff, Referrer-Policy, X-Frame-Options DENY, Permissions-Policy with the microphone for our own site only). Checked on the live site; reloading `/book` works, with no console errors.
- Live at https://toddler-talk-blush.vercel.app (Vercel Hobby). GitHub secret scanning and Dependabot alerts turned on by the user.
- `src/components/PhoneFrame.tsx`, used in `src/app/_layout.tsx`: on screens 600 px or wider (laptops), the app shows at phone size (390 wide, up to 844 tall, rounded corners) centred on an Ink backdrop. Phones are unchanged. It decides by screen width, not platform.

**Decided**
- Branch renamed `master` → `main`; `main` is production on Vercel.
- `supabase/` (Session B) is committed as a backup. Nothing applies it until Day 3, and its access rules still need the user's 🔒 approval.
- CSP allows inline styles (`style-src 'unsafe-inline'`), which React Native Web needs; scripts are our own files only. Supabase is already allowed for Day 3.
- Install-as-app (web app manifest, Home Screen icon) was offered and not taken today.

**Assumed (to confirm)**
- Today on a real Android phone matches prototype 2.2 (GATE 2, not yet checked on a phone).

## 7 Dec 2026: laptop phone preview (portfolio addition)

**Built**
- `PhoneFrame` now shows the app inside a realistic phone on screens 600 px or wider: Ink bezel, side buttons, a status bar (9:41, signal, battery), the Dynamic Island on iPhones or a camera hole on Androids, and a home bar on iPhones. The screens pad themselves below the status bar through the safe-area insets, as on a real phone.
- From 1000 px wide, a white "Preview" card sits beside the phone: six phone tiles (iPhone 16, iPhone 17, iPhone 17 Pro Max, Pixel 9, Galaxy S24, Redmi Note 13) and a Fit to window / Actual size switch. Both choices are remembered in the browser.
- Background: Ocean. On phones (under 600 px) nothing changes.

**Decided**
- A portfolio addition, asked for by the user (modelled on a reference app's demo controls). It's not in `scope.md`, because it's presentation only.
- Fit to window shrinks the whole phone evenly, never stretched or cropped. Actual size shows 1 point = 1 screen pixel, and the page scrolls.
- Phone sizes are points = screen pixels ÷ pixel density, worked out from published resolutions: iPhone 16 393×852, iPhone 17 402×874, iPhone 17 Pro Max 440×956, Pixel 9 412×923, Galaxy S24 360×780, Redmi Note 13 393×873.

**Assumed (to confirm)**
- Device sizes are from memory of published specs, not checked against a live source.

## 8 Dec 2026: Day 1 closed (first-run screens and recording)

**Built**
- (Committed 7 Dec in 9d22371.) First-run screens 1.1, 1.2, 1.3, 1.6, 1.8, 1.9, 1.10, 1.14, 1.16 and Today (2.2). Answers are recorded with the browser's MediaRecorder and kept on the phone (IndexedDB). Nothing leaves the phone until Day 3.
- `.claude/agents/rules-checker.md`: a read-only checker on the Haiku model. It runs typecheck, lint and tests, then checks changed files against the `CLAUDE.md` rules and lists 🔒 items. It never edits.

**Decided**
- **Jest, jest-expo and @types/jest** (dev only) were added for the logic tests named in `architecture.md` (question pick, age bands, one-nudge rule). They come with Expo's own test setup, ship nothing to phones, and run only on the laptop.
- `Date.now()` stays in the recording timers (`record.tsx`, `recorder.web.ts`, `FamilyProvider.tsx` `startedAt`, the ID generator). They measure how long a take lasts, not the calendar date, so the tester fast-forward doesn't need to move them. Calendar dates go through `now()`.

**Checked**
- Rules-checker on 9d22371: typecheck, lint and 12/12 tests pass; no colour, font, platform, secret or unsafe-HTML problems.
- GATE 2: the user opened the live link on their phone, recorded an answer and heard it back: "it's nice", 8 Dec.

**Assumed (to confirm)**
- ~~iPhone Safari check owed~~ Done: the user confirmed Day 1 works in iPhone Safari too, 8 Dec.
- 🔒 Child names, birthdays and audio are kept only on the phone so far. Checklist §6 (children's data, DPDP Act) is reviewed when Day 3 adds the back-up.

## 8 Dec 2026: Day 2 closed (Little Book, Swap, Try the demo)

**Built**
- Little Book (5.1) with a week strip under the title (pal shape on days with an answer, dashed circles otherwise), All / Favourites, and memory cards, newest first. Empty Book (5.9). Commit 846a09f.
- Play a memory (5.2): date, age, category, question, words, big player and favourite heart. Back always goes to the Book.
- Swap with Undo on Today (2.3): `swapQuestion()` in `pick.ts` picks from the same age band, hosted by the next pal, never one already shown that day. Unit tests added.
- 🔒 Try the demo: a sample family (Maya, 3, 8 answers over two weeks, 3 favourites) built into the app (`src/demo/sampleFamily.ts`) and held in an in-memory store (`src/storage/memoryStore.ts`). `FamilyProvider` sends every read and write through one `store`: the phone's IndexedDB for the family, the memory store for the demo. Leave demo or a reload throws it away.
- 8 demo clips recorded by the user (adult voice, Windows Sound Recorder, .m4a) in `public/demo/`, served from our own site.
- Phone fixes after testing (ef99370, f8f721d, 56ce9b4): main buttons pinned to the bottom of Welcome, Add your child and First question; on screens under 720 points tall these screens tighten so they fit without scrolling; the birthday field listens to change, input and blur; Add your child says what's missing while Done is grey, and Done now comes before "+ Add another child".

**Decided**
- Demo voices: recorded sample clips (user's choice), short toddler-style lines. They're public files, so an adult voice was used.
- Week strip goes under the Book title (prototype 5.1 had none; story 5.1 asks for one).
- Then & now chip, Edit words and Share aren't shown until they exist (X4).
- Done before "+ Add another child" on Add your child, asked for by the user (prototype F1-03 had it second).
- New theme token `glass` (unselected chips on Ocean, from prototype 5.1). No new packages.
- Next after Day 3: the Questions tab only (browse by pal, star, Ask today), from Slice 6. Settings wait.
- "Try the demo" is mainly for the portfolio (recruiters and friends), and can also show a new parent what a Book looks like.

**Checked**
- Rules-checker: typecheck, lint and 21/21 tests pass. Its one finding (questions set in Figtree) was fixed: questions are in Unbounded.
- In the browser: after using the demo (including a favourite), the real family's IndexedDB rows were unchanged and the app returned to that family's Today; with no family, IndexedDB stayed empty.
- GATE 2: the user tested on the live site on their phone: "Everything works", 8 Dec.
- GATE 3 🔒: the user approved how the demo is kept apart, 8 Dec.

**Assumed (to confirm)**
- Swaps are kept in memory for the day; a reload goes back to the day's first question.
- Switching children on the Book waits for Slice 4; the avatar does nothing yet.
- Demo clips are from Windows Sound Recorder (fragmented MP4). The user reported everything works on their phone; a separate Android Chrome pass wasn't reported.
- Native (APK) playback is still a stub; demo clips and saved answers play on the website only until the bonus APK slice.

## 10 Dec 2026: Session B access rules approved (Y3)

**Built**
- Nothing new. Review only of `supabase/migrations/20261206000002_rls.sql`, `20261206000003_storage.sql` and the "Who can see what" table in `data-model.md`.

**Decided**
- 🔒 User approved the access rules as written, 10 Dec: parents control their own family only; family members see child names and pals (not birthdays) and only answers shared with the circle; Grandma's link is server-only and one answer; anyone else sees nothing; a shared answer stays shared until a parent switches it off; one family per account; account deletion has a 30-day grace period, then rows and audio are removed.

**Checked**
- Approval is of the rules as written. The 143 database checks have run only on a stand-in database; they have not yet run on real Supabase (needs Docker, Y4, and the Mumbai project, Y6).

**Assumed (to confirm)**
- 🔒 Parent consent and privacy note at account creation (Slice 1 build list) was not decided or built at the time of this approval (see the Day 3 entry below). It is not covered by this approval. Needed before Day 3 sends children's answers to the server.
- 10 Dec: user asked for the consent note to be added to Day 3. It is now a Day 3 item in `progress.md` §0, to be planned and approved before it is built (security-checklist §6 applies).

## 10 Dec 2026: Day 3 build (accounts, back-up, portfolio story), in progress

**Built**
- Database pushed to the Mumbai project (`iuymjtgmhigtsbhdlotd`): schema, access rules, private `audio` bucket, 60 questions. Signed-out check: every table refuses, the audio bucket has no public files.
- Google sign-in (PKCE, return to `/auth-callback`), Back it up with the consent box, Welcome back, offline screen, Today's back-up reminder, `/privacy`, `/case-study` linked from Welcome.
- Back-up sync (`src/backup/sync.ts`): same IDs on phone and server so a retry never duplicates; an answer is marked backed up only after every step succeeds; the phone copy is never deleted; a new phone downloads answers and audio once.
- A back-up test against real local Supabase in Docker (`sync.local.test.ts`, run with `jest.local-supabase.config.js`): phone A uploads, phone B on the same account gets it, a stranger sees nothing.

**Decided**
- 🔒 Privacy note wording approved by the user (10 Dec), with the no-selling/no-ads line and the Groq "later" section. Contact: a new project Gmail (placeholder until it exists).
- New dependency `@supabase/supabase-js` ^2.120.0: the official Supabase client for sign-in, database and storage. Already planned in `architecture.md`; not on the avoid-list. Its 25 moderate audit warnings all come from other packages (jest, expo tools, react-native-svg), none from Supabase.
- If a phone's family and the account's family differ, nothing is merged; a calm screen says so.
- Welcome now has three buttons, so its pals shrink below 820 points tall (was 720) to fit without scrolling.

**Assumed (to confirm at GATE 3)**
- A "Not now" button on Back it up, not in the prototype, so the screen is never a dead end.
- The case-study page has no screenshots yet; it shows live pals and colour swatches instead.
- The parent's Google name is saved as their display name in the family; Google's profile stays in Supabase's sign-in records; the session is kept in the browser's storage.

## 10 Dec 2026: Live back-up fix, table permissions 🔒

**Found**
- First iPhone test: Google sign-in worked (session created), but back-up showed "That didn't work". The live Mumbai project does not grant tables to signed-in users by default; the local Docker stack does, so all local tests had passed. A signed-in parent could not read or write any table, and nothing reached the server.

**Built**
- Migration `20261210000001_table_grants.sql`: writes the table permissions out explicitly, exactly matching the local stack (read/write family tables; read-only families, family_members, questions; add-only events and feedback; nothing on notifications_sent; nothing for signed-out visitors). RLS still limits rows.
- Test `04_table_grants.test.sql` fails if these permissions are missing or wider.

**Checked**
- Locally: removed all table permissions to reproduce the live failure (back-up test failed), applied only this file, then 145/145 database checks and the real back-up test passed.
- Live: user approved (10 Dec); applied with `db push`. Permissions read back table by table and match the plan; signed-out visitors can read nothing.
- The pgTAP checks could not run against live: pgTAP is not installed there. Not installed without asking.

## 10 Dec 2026: Day 3 closed

**Checked**
- GATE 2: the user signed in with Google on an iPhone and a laptop; the same answers played on both. Live server held one family (our own child), 2 answers with audio, and one `consent_given` record.
- GATE 3 🔒: the user approved sign-in, consent, back-up and what's on the server, including the wording changes to the privacy note, the "Not now" button, the case-study page without screenshots, and the reused no-wifi icon on "This account has another family".

**Decided**
- A laptop that made its own family before signing in keeps its answers on the device ("This account has another family"); nothing merged. Working as planned.

**Still open**
- Privacy contact email is a placeholder; fill before real testers.
- pgTAP checks can't run on the live project (pgTAP not installed there); they run locally.
- "This account has another family" could get its own icon later.

## 11 Dec 2026: Priorities after Day 3

**Decided**
- The project's goal is a resume and portfolio piece for an AI PM or FDE role: idea → research → flows and prototypes → built and live, with an AI feature and real user numbers.
- New order: 1. Transcription (AI), 2. Daily reminder, 3. friend-family test (privacy contact email and a simple delete-account option first), 4. finish the case study. Replaces the 8 Dec choice of the Questions tab next.
- Maybe, if time allows: sharing, Questions tab.
- Deliberately cut, to be explained in the case study: simulated subscription, several children, anniversary re-ask, full Settings, tester tools, APK. All stay in `scope.md` as future work; nothing is removed from the docs.

## 11 Dec 2026: Transcription (AI) and Edit words 🔒

**Built**
- Server function `supabase/functions/transcribe`. It runs as the signed-in parent, so the access rules decide what it can read and write; it never uses the service key. It sends one answer's audio to Groq Whisper (`whisper-large-v3`, `language=en`, `temperature=0`) and saves the words with status `done`. It never overwrites `edited` words. Its logs hold only the answer id and the outcome.
- `clean.ts`: drops segments Whisper marks as probably silence (`no_speech_prob` ≥ 0.6) and known phantom phrases ("Thank you.") that come with doubt, then caps the words at 2,000 characters. If nothing is left, the words are empty and the app says "No words caught".
- Back-up: words come down to every phone, an edit goes up (status `edited`), missing words are asked for after each back-up (5 per run, 3 tries per answer per phone), and the app now backs up once on open so the other phone's edits arrive.
- Play a memory: words, or a calm note (not backed up yet / writing out / no words caught / couldn't write them out), plus an Edit words button (hidden in the demo). Edit words screen (N-12) with "Listen while you edit". `PlayButton` gained an optional label.
- Privacy note: Transcription section now in the present tense, version `2026-12-11`.

**Decided**
- Edit words is part of this session (user, 11 Dec).
- Consent: wording updated, no re-ask. The `2026-12-10` version already named Groq as coming (user, 11 Dec).
- Retries come from the app, not `pg_cron`: a scheduled job would need the service key. Answers that are only on the phone get no words.
- `verify_jwt` is off for `transcribe`; the function checks the sign-in itself (`auth.getUser`), so it works with Supabase's newer signing keys.
- Accepted risk: a parent could keep re-asking for their own failed answers. Cost ₹0 (free tier); worst case is Groq's rate limit.
- "Whose answer?" tags on Edit words are left out (one child per family).

**Assumed / checked**
- Groq terms (checked 11 Dec, details in `privacy-note-draft.md`): no inputs kept by default, apart from up to 30 days of abuse or reliability logs, which Zero Data Retention turns off; no training on inputs; processed in the US. The note's "doesn't keep" line needs **ZDR switched on** (Y8).
- Groq lists 20 requests a minute and 2,000 a day for whisper-large-v3; it may be lower on the free plan. Either way it's plenty for 5–10 families.
- The server function hasn't run yet (no Deno here, no Groq key yet). It is tested on the live project after Y8.

**Gates (11 Dec)**
- Y8: Groq key set in Supabase secrets, Zero Data Retention on. Function deployed with `--use-api` (the Docker route hung). Live checks: calls with no sign-in or a fake one get 401.
- GATE 2 on iPhone Safari: words for every backed-up answer, accurate for our child's speech; Edit words saved. Skipped by choice: a silent clip on a phone (one question a day) and an edit seen on a second device. Android Chrome also checked by the user, 11 Dec.
- While testing: the laptop holds its own separate family that was never backed up (the 10 Dec "other family" case), so it rightly got no words.
- GATE 3 approved by the user.


## 11 Dec 2026: Daily reminder (Pick your nudge, Allow alerts, one nudge a day) 🔒, closed 13 Dec

**Built**
- Screens: 1.4 Pick your nudge (`pick-nudge.tsx`, F1-04) after Add your child, with Remind me / Skip for now; setup dots now 3 steps. 1.5 Allow alerts is the browser's own prompt, asked straight from the Remind me tap. S.2 Nudge time (`nudge-time.tsx`, N-05) from the gear on Today: Nudge me switch, time, moments, Save, and "Nudges are off on this phone" with how to turn them on. 1.14 Not right now names tonight's nudge time. Shared `NudgePicker` and `AlertHelp`.
- Notifications interface `src/notifications/notifications.{web,native}.ts` (native is a stub: APK cut). Web: service worker `public/sw.js` (shows the nudge, Open / Not today; no caching), `public/manifest.json`, icons and `public/index.html` so iPhone can add it as a Home Screen app.
- 🔒 Back-up sends the nudge (`src/backup/nudgeSync.ts`): nudge time and moments (this phone's change wins until sent, otherwise the server's comes down), this browser's push address for this parent (an old one is removed), and the next 7 days of questions per child to `daily_questions` (`src/notifications/week.ts`, using `pickTodaysQuestion`; today's row is the swapped one, or the answered one). A failure here never fails the back-up. A swap or nudge change triggers a back-up.
- 🔒 Server function `supabase/functions/send-nudges`: called every 15 minutes by `pg_cron` + `pg_net` (migration `20261211000001_nudge_cron.sql`), with a shared secret (`NUDGE_CRON_SECRET`, also in Vault). Uses the service role key (first use) to find families due in their own time zone (up to an hour after their time), claims `notifications_sent` first (one nudge per family per day), sends one Web Push per parent browser, deletes addresses the browser dropped (404/410), and frees the claim if nothing got through. Skips a family whose children have all answered today. Logs only counts. Logic in `plan.ts`, tested with Jest.
- Privacy note: new section "The daily nudge", version `2026-12-11.2`.

**Decided**
- The phone uploads the next 7 days of questions so the nudge can name tonight's question (user, 11 Dec).
- Nudges start once the family is backed up; before that, the time and alert permission are kept on the phone (user, 11 Dec).
- Only S.2 Nudge time is built from Settings (user, 11 Dec).
- Plain iPhone Safari gets an "Add to Home Screen" tip instead of the alert prompt (user, 11 Dec).
- New dependency, server only: `npm:web-push@3.6.7` inside `send-nudges`. Why: Web Push needs RFC 8291 encryption and VAPID signing; `web-push` is the most widely used library for it (well maintained, millions of weekly downloads). The Deno-native `@negrel/webpush` was considered and not used: its README says it hasn't been reviewed by crypto experts. Nothing new in the app's `package.json`.
- Only parents get nudges (not family-circle members).
- "Not today" on the nudge just closes it: skipping needs no record (no streaks).
- Default nudge 6:30pm with Dinner and Bath picked, as in F1-04. Time moves in 15-minute steps to match the job.
- The nudge title rotates through the family's good moments by day ("A good one for bath time tonight").
- No new table permissions were needed: `daily_questions` and `push_subscriptions` were already granted and covered by the family-isolation tests.

**Assumed / checked**
- iPhone Home Screen apps keep their own storage, separate from Safari. A parent who adds the app to the Home Screen must sign in there, and the back-up brings their family down. The tip says "Back up your answers first".
- Supabase injects `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEYS`) into Edge Functions; the function accepts either.
- Local checks: migration applies; 145 database checks pass with it; the cron job's call does nothing while the Vault secrets are missing. The send-nudges function could not be run locally (the local function runtime hangs on start, as on 11 Dec), so it is tested on the live project after Y9.
- In the browser pane, alerts are refused automatically: that proved the "refused" path (setup carries on, S.2 shows "Nudges are off").

**12–13 Dec: going live and phone testing**
- Built: Save on S.2 now writes the nudge and this phone's alert address straight to the account, reads both back, and only then says "✓ Your nudge is set for …"; otherwise it says why (not backed up, offline, alerts off, or a short error). Fixed: a back-up already running during Save could overwrite the new time with the server's old one (test added). Fixed: S.2 and Pick your nudge showed the defaults when opened straight from a page load.
- Checked live: the cron job runs every 15 minutes and `send-nudges` answers 200 with the right secret, 401 without.
- GATE 3 🔒 approved (user, 13 Dec): service role key in `send-nudges`, cron secret, VAPID keys, push addresses and week of questions on the server, child's name on the lock screen, `web-push`, privacy note v2026-12-11.2.
- Decided (user, 13 Dec): close the Daily reminder after testing the screens on a laptop and iPhone, and stop Android testing for now.
- Not yet proven: a nudge reaching a phone. The server never received an alert sign-up from a test phone (0 push addresses, 0 nudges sent). Prove this before the friend-family test.
- Learned (for the case study): the iPhone Home Screen app has its own storage, so tapping Get started there made a second, unlinked family that can't back up to an account that already holds one. The tip should say "I already have an account" more clearly, and there's no Sign out to switch accounts (full Settings was cut).
