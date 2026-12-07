# toddler talk: architecture

Status: **approved 6 Dec 2026.** Nothing here is built yet. Items marked 🔒 touch auth, secrets or data handling and need your explicit approval.

## 1. What we're building for

| Fact | Value | What it means for the build |
|---|---|---|
| Users | 10–20 people (about 5–10 families), then a go-to-market launch | Small. Free tiers are plenty. Don't build for scale yet. |
| Where | India | Store the data in Supabase's Mumbai data centre: closest to the users, so the app is faster and the data stays in India. Make Grandma's link preview look right in WhatsApp, since that's where most links will be shared. |
| Money | ₹0 a month. Free tiers only. | Every service below has a free tier that fits. No paid add-ons. |
| Builder | A student product manager building with AI, new to JavaScript and React | Pick common, well-documented tools, because AI writes them best. Few moving parts. |
| Release | **Now:** a web app on Vercel (iPhone and any browser) and a native Android APK shared directly. **Later:** Play Store and App Store. | One codebase that builds a website and a native Android app today, and a native iPhone app later |

## 2. Recommendation in one line

**One Expo (React Native) app, written once in TypeScript. It builds a native Android APK (with EAS Build) and a website (hosted on Vercel). Supabase handles sign-in, the database and audio storage. All on free tiers, with data in Mumbai.**

**Why Expo (decided 6 Dec):** recording is the product, and the App Store and Play Store are the plan.
- **Recording:** Android gets the phone's own recorder (`expo-audio`), which keeps going when the screen locks.
- **Nudges:** Android gets real notifications, scheduled on the phone, with no notification server.
- **Stores:** the Play Store and App Store take a native Expo app as standard. Apple often rejects an app that's just a website in a wrapper.
- **Updates:** testers don't reinstall for each change. EAS Update sends new code straight to the APK.
- **Later:** an iPhone native build is the same code, built with EAS, once you have an Apple developer account.

**What it costs us:** a steeper start (Expo tools plus EAS), React Native styles instead of web CSS, and a website that's good but less polished than a pure web app. Recording, offline storage and nudges each need a web version and an Android version behind one shared interface.

| | Website (iPhone users, anyone with a link) | Android APK |
|---|---|---|
| Built with | `expo export --platform web` → Vercel | EAS Build (`preview` profile → `.apk`) |
| Recording | Browser recorder (MediaRecorder) | `expo-audio` (native) |
| On-phone storage | IndexedDB (browser) | SQLite + the phone's files |
| Daily nudge | Web Push (iPhone: after adding to the Home Screen, iOS 16.4+) | Local notification scheduled on the phone |
| Updates | Instant on deploy | EAS Update, instant, no reinstall |

## 3. The stack, with reasons

| Layer | Choice | Why this one | Free-tier limit to watch |
|---|---|---|---|
| Language | **TypeScript** | JavaScript with types. Mistakes show up while AI writes the code, not when a tester taps a button. | — |
| App framework | **Expo** (React Native) with **Expo Router** | One codebase for Android, web, and iPhone later. File-based screens, like web pages. The most common way to start a React Native app. | — |
| Building the APK | **EAS Build**, `preview` profile | Builds the APK in the cloud, so no Android Studio needed on your laptop | A limited number of free builds a month. Check the current limit in Slice 0. Updates don't use builds. |
| Shipping updates | **EAS Update** | Pushes new code to installed APKs, with no reinstall | Free plan covers far more than 20 users |
| Styling | React Native **StyleSheet** + one `theme.ts` with the Version 2 tokens (Sunshine, Tangerine, Ocean, Leaf, Bubblegum, White, Ink, radii, spacing) | Built in, so no extra library. The prototypes use inline styles, which translate almost one to one. | — |
| Fonts | **Unbounded + Figtree** via `@expo-google-fonts` | Bundled into the app, so they work offline | — |
| Pals | **react-native-svg** | The pals are already drawn as SVG in the prototypes | — |
| Recording | `expo-audio` on Android. The browser's **MediaRecorder** on web. One `Recorder` interface. | Native where it matters most. Mono, about 32 kbps (Android: AAC `.m4a`). | — |
| On-phone storage | **expo-sqlite** + **expo-file-system** on Android. **IndexedDB** (via Dexie) on web. One `LocalStore` interface. | Keeps recordings safe before upload (decision 8), and clips from the last 30 days for offline play | Phone storage |
| Notifications | **expo-notifications** local schedule on Android. **Web Push** (VAPID) on web. | Android needs no push server or Firebase. The app schedules the next 7 days of nudges whenever it opens. | — |
| Sign-in 🔒 | **Supabase Auth**: Google, plus a **6-digit email code** (see section 8) | Free. Sessions handled for us. | 50,000 monthly users |
| Email for codes 🔒 | **Custom SMTP: Brevo free plan** (or a Gmail app password) | Supabase's built-in email only sends to your own team's addresses | Brevo: 300 emails a day |
| Database 🔒 | **Supabase Postgres**, Mumbai region (`ap-south-1`), with **Row Level Security** on every table | Real SQL. The database itself decides who can see what, so an app bug can't leak another family's data. | 500 MB database |
| Audio storage 🔒 | **Supabase Storage**, a **private** bucket, played through signed links that expire within an hour | Audio is never public (assumption A3) | 1 GB stored, 5 GB downloads a month |
| Server code | **Supabase Edge Functions**: transcription, Grandma's share page data, invite acceptance, web push, deletion | Secrets stay on the server. No separate server to run. | 500,000 calls a month |
| Scheduled jobs | **Supabase `pg_cron`**, every 15 minutes | Re-asks, plan clock, web nudges, 30-day deletion, transcription retries | Included |
| Website hosting | **Vercel** (static export of the Expo web app) | Free, fast in India, preview link on every push | Hobby plan |
| Transcription 🔒 | **Groq's Whisper API, free tier** (alternative: Gemini API free tier), called from an Edge Function | Good with Indian English, and free at our volume. Set to **English only** (decided 6 Dec), which improves accuracy. The audio leaves our system for this, so it's in the privacy note. | Rate limits per minute and day: fine for 20 users |
| Validation | **Zod** | Checks every input in the Edge Functions | — |
| Zip export | **fflate** | "Download everything" is built on the phone, then saved (web) or shared (Android) | — |
| Analytics | **Our own `events` table** (no third party) | Activation, Day 7 and Day 30 come from our own data. No child data goes to an analytics company. | Inside the 500 MB |
| Tests | **Jest** (comes with Expo) for logic: age bands, question pick, one-nudge rule. **Maestro** (free) for one end-to-end journey per slice on Android. | Catches regressions when AI changes code you can't fully read yet | — |
| Code home | **GitHub** (private repo), connected to Vercel and EAS | Every push gives a web preview link | Free |

**Storage check:** a 1-minute answer at 32 kbps is about 240 KB. At 20 users × 1 a day × 6 months that's roughly 900 MB, just under the 1 GB limit. We'll watch it on a dashboard.

## 4. How it fits together

```mermaid
flowchart LR
    App("Expo app: Android APK, and web on Vercel") -->|"sign in, read and write (RLS)"| SB("Supabase Mumbai: Auth, Postgres, private Storage")
    App -->|"upload clip when online"| SB
    Grandma("Grandma's browser") -->|"/l/token on the Vercel site"| Fn("Edge Functions")
    Fn -->|"server-only key"| SB
    Cron("pg_cron every 15 min") --> Fn
    Fn -->|"audio for words"| Groq("Groq Whisper")
    Fn -->|"Web Push (web only)"| App
    EAS("EAS Build and Update") -->|"APK and code updates"| App
```

**Recording path:** record → save on the phone with an ID made on the phone → show "Saved" (decision 8) → upload when online → the database row is created → transcription runs → the words appear. Uploads use the phone's ID, so a retry never makes a duplicate.

**Grandma's page:** a screen in the web app (`/l/[token]`). It asks an Edge Function for one memory by its token. The function returns the words and a one-hour signed audio link, or "no longer shared". WhatsApp's preview shows a fixed toddler talk card, never the words or audio.

## 5. Principles to follow

1. **Never lose an answer.** Write to the phone first. Only delete the local copy after the server confirms.
2. **The database guards the data.** Every table has Row Level Security. Never rely on hiding a button for privacy.
3. **Secrets live only on the server.** Anything starting with `EXPO_PUBLIC_` ships inside the app, so only the public Supabase key may use it.
4. **One interface, two platforms.** Recording, local storage and notifications each have one interface, with `.native.ts` and `.web.ts` versions. Screens never check the platform themselves.
5. **Build one vertical slice at a time,** end to end, and ship it to the APK and the web. Never half of every flow.
6. **Match the prototype and the design system.** Tokens from `theme.ts`, not hand-picked colours.
7. **Fewer libraries.** Each new dependency needs a reason in `decisions.md`. Prefer Expo's own packages.
8. **Time comes from one place.** A single `now()` helper, so the tester menu can fast-forward it for Flows 4 and 6.
9. **India first:** times in IST (stored in UTC with each family's time zone), works on low-end Android and a weak connection.

## 6. Dependencies to avoid

| Avoid | Why |
|---|---|
| Redux, MobX or other state libraries | React state plus the Supabase client is enough |
| UI kits (React Native Paper, NativeBase, Tamagui themes) | They fight the Shape Pals design. We build our ~15 components ourselves. |
| NativeWind / Tailwind (for now) | Extra build setup. StyleSheet plus tokens is enough. |
| Firebase alongside Supabase | Two backends double the auth and privacy work. Local notifications mean we don't need Firebase for push. |
| Third-party analytics or session replay | Children's voices and names must not reach tracking companies |
| Bare React Native, or "ejecting" from Expo | Loses EAS Build and Update. Expo's config plugins cover what we need. |
| Native modules that don't work with Expo | Every package must say it supports Expo |
| FFmpeg or server audio conversion | Heavy. We store the format each phone records. |
| Paid services, or any free trial that later charges | ₹0 budget |

## 7. Tradeoffs we're accepting on purpose

| We accept | In exchange for |
|---|---|
| A steeper start: Expo, EAS and React Native styles to learn | Native recording and nudges on Android, and a standard path to both stores |
| Recording, storage and nudges each have two versions (web and Android) | One app codebase for everything else |
| The website is less polished than a pure web app | Native Android now, native iPhone later |
| iPhone testers use the website for now, and nudges need it on the Home Screen | No $99 Apple fee until the App Store |
| Android shows an "unknown sources" warning when installing the APK | No Play Store account (one-time fee) yet |
| A limited number of free EAS builds a month | ₹0. Most changes ship through EAS Update, which doesn't use builds. |
| Free Supabase projects pause after about a week with no activity | ₹0. Daily testers and the 15-minute cron keep it awake. |
| Vercel Hobby is for non-commercial use | Free now. A paid plan is part of the go-to-market decision. |
| A transcription provider hears the audio | Automatic words (decision 13). Named in the privacy note. |
| Audio formats differ (Android AAC, Chrome WebM, Safari MP4) | No conversion server. All three are tested in Slice 1. |

## 8. Auth approach 🔒

- **Who signs in:** parents and family members who choose to join, with Google or an email code. Grandma's listening page needs **no** sign-in. It uses a private link token.
- **When:** only after the first saved answer (decision 2). Before that, the app runs with no account, and everything lives on the phone.
- **🔒 Change: a 6-digit email code instead of a magic link.** In a native app, a link in an email has to reopen the app (deep linking), which is fiddly on Android and breaks if the email opens in another browser. Typing a 6-digit code works the same on web and Android. Screen A.2 "Check your email" changes from "open the link" to "enter the code". Supabase supports this out of the box.
- **Google sign-in:** Supabase's Google sign-in, opened in the phone's browser with `expo-web-browser` and returning to the app. It needs a free Google Cloud OAuth client.
- **Roles:** `family_members.role` is `parent` or `family`. Row Level Security checks the role on every read and write.
- **Partner joining:** a parent invites by email. The partner signs in with that email, and the invite is accepted by an Edge Function, never by the app itself.
- **Sessions:** on Android, the session is stored encrypted, with the key in the phone's secure store (`expo-secure-store`), following Supabase's Expo guide. On web, it's in browser storage (Supabase's default). Signing out clears local recordings only after they've uploaded.
- **Apple sign-in:** off until the App Store release (decision 25). Apple requires it then, if Google sign-in is offered.
- **Consent:** at account creation, the parent confirms they are the child's parent or guardian and agrees to the privacy note, as India's DPDP Act 2023 asks for children's data. (This is not legal advice. Check it before the public launch.)

## 9. Deployment

- **Code:** GitHub, private repo.
- **Website:** Vercel builds `npx expo export --platform web` on every push. `main` goes to production (`toddlertalk.vercel.app` or similar), and every branch gets a preview link.
- **Android APK:** EAS Build `preview` profile makes an installable `.apk`, shared by a Google Drive link. New builds only when native parts change (a new package, icon, permissions). Everything else ships through **EAS Update** to a `preview` channel.
- **🔒 Signing key:** let EAS create and store the Android signing key, and download a backup copy to keep outside the repo. Losing it means testers must uninstall, and the Play Store will need the same key.
- **Supabase:** one project in Mumbai. Database changes are migration files in `supabase/migrations/`, and Edge Functions live in `supabase/functions/`, so everything can be rebuilt from code.
- **Environments:** one Supabase project for now (the free plan allows two). A separate staging project comes before go-to-market.
- **Secrets:** in Supabase secrets (service role key, Groq key, VAPID private key, SMTP password) and EAS/Vercel environment settings. Never in the repo. `.env*` stays in `.gitignore`.
- **Developing:** start in **Expo Go** on an Android phone (no build needed). Switch to an Expo **development build** once a package needs it.

## 10. The case against this proposal

To be fair, here's where this plan is weakest:

1. **It's a lot to learn at once.** Expo, Expo Router, EAS Build, EAS Update, React Native styles, plus web quirks. A pure Next.js web app has fewer moving parts, and you'd ship your first screen sooner. *Counter:* Slice 0 is only setup. It ends with one screen on a real phone and on the web, before any feature work.
2. **The web version is a second-class citizen,** and iPhone testers use it for the whole test. Expo web can render things differently from Android, and web recording and push are the fragile parts. If iPhone testers have a poor experience, the feedback is skewed. *Counter:* every slice is checked in iPhone Safari before it's marked done. The iPhone native build is the real fix, once there's an Apple account.
3. **Two versions of recording, storage and nudges means two sets of bugs** in exactly the parts that matter most. *Counter:* each sits behind one interface, with tests on both, and Slice 1 builds and tests all of them first.
4. **Supabase Row Level Security is easy to get subtly wrong,** and you can't yet review SQL policies yourself. One bad policy could expose another family's clips. *Counter:* every policy gets an automated test that a stranger *can't* read the data.
5. **Free tiers can change or run out** (EAS build limits, a free transcription API's terms, a paused Supabase project) at the worst moment. *Counter:* transcription sits behind one function, so it can be swapped in an hour. Usage limits appear in the tester menu.

## 11. Open questions for you

1. ✅ **Sign-in:** Google first, then a 6-digit email code (approved 6 Dec). Screen A.2 updated.
2. ✅ **Transcription:** Groq, English only (approved 6 Dec). Alternatives are listed in `decisions.md`.
3. ✅ **Android signing key:** EAS manages it, you keep a backup, and the same key is uploaded to Play App Signing later (approved 6 Dec). The app ID is chosen in Slice 0 and never changes.
