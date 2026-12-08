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
- The iPhone Safari check for Day 1 was not mentioned. It's still owed before Day 1 counts as fully done.
- 🔒 Child names, birthdays and audio are kept only on the phone so far. Checklist §6 (children's data, DPDP Act) is reviewed when Day 3 adds the back-up.
