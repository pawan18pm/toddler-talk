# toddler talk — build plan (draft for review)

Status: for review. Nothing has been built yet. Version 2, 4 Dec 2026: updated for the website and Android APK test release.

## 1. Inputs

**Customer and outcome**
- A parent of two young daughters.
- They want an interesting question ready to ask at any moment, and every answer recorded as audio and kept for good, captured in seconds on their phone.

**Target for this step (confirmed)**
- A **website** hosted on Vercel, for iPhone users and anyone else. It works in Safari or Chrome and can be added to the Home Screen.
- An **Android APK** shared directly with friends.
- **No App Store or Google Play release yet,** and no real payments.
- **Goal:** hands-on testing with friends and family, and their feedback.

**Can be inspected**
- Brief: `docs/PROJECT_BRIEF.md`
- Flows and decisions: `docs/user-flows.md` (six journeys)
- Flow boards: Key Journeys canvas, with sources in `journeys/project/`
- Design system:
  - Shape Pals canvas, sources in `ds2/project/`
  - Version 2 (Unbounded + Figtree) and Version 1 (Bricolage)
- Reviewed prototype: Screens by flow canvas, sources in `screens/project/`
  - 65 static screens for all six flows, in Version 2
  - 17 clickable screens for Flow 1, in Version 1

**Missing**
- **Existing code:** none. This is a new build.
- **Questions tab and settings:** no screens yet. This includes notification time, the family circle list, and account deletion.
- **Partner sign-in, Questions tab, editing a saved transcript:** no screens.
- **Question bank:** no content. Only sample questions exist.
- **Design version:** not chosen. Every flow exists in Version 2, but only Flow 1 exists in Version 1.

## 2. Assumptions (to confirm)

- **A1.** One family account holds both parents, their children and invited family members.
- **A2.** Testers are friends and family, up to about 50 families. The website and the APK share one backend, so a family can use both.
- **A3.** Recordings never leave the family's private storage unless a parent shares a link.
- **A4.** Answers from the last 30 days stay on the device for offline playback (in the browser's storage on the web).
- **A5.** Each child has her own pal, and two children can't share one.
- **A6.** The paywall is shown but simulated. Testers get the full app free, and nobody is charged.

## 3. Recommended technical approach

These are recommendations, not decisions.

- **One codebase:** Expo (React Native) with Expo Router, built for **web and Android** from the same code. Leave out the iPhone native build until TestFlight.
- **Website:**
  - Export the static site from Expo and host it on Vercel (free plan).
  - Add a web app manifest and service worker, so iPhone users can add it to the Home Screen as an app, with an icon and full-screen view.
- **Android APK:** EAS Build with a "preview" profile that produces an `.apk`. Share it by link and update it with EAS Update, so testers don't need to reinstall for every change.
- **Recording:**
  - Android: `expo-audio`.
  - Web: the browser's own recorder (MediaRecorder).
  - Both sit behind one recording component. Safari records in a different audio format, so the server converts files to one format after upload.
- **Storage on the device:**
  - Android: SQLite with the phone's file system.
  - Web: the browser's built-in database (IndexedDB).
  - Both use one "save locally, then upload" layer.
- **Backend:** Supabase (free tier). It provides Apple, Google and email sign-in, a Postgres database, private audio storage, and scheduled functions.
  - Google sign-in works on both web and Android.
  - Sign in with Apple on the web needs the $99 Apple account, so skip it for now: email and Google are enough.
- **Daily nudge:**
  - Android: a scheduled local notification.
  - Web: push sent from the server via a service worker. On iPhone, this only works once the site is added to the Home Screen (iOS 16.4 or later).
  - Everywhere: Today also shows the question whenever the app is opened.
- **Transcription:** a speech-to-text API run on the server after upload (about $0.001–0.003 per answer). The parent can always edit the words.
- **Grandparents' listening page:** part of the same Vercel site, as a public route opened only by a private link.
- **Payments:** none in this step. The Plans screen and trial screens show, but "Start my free week" simply unlocks the app. RevenueCat and real store billing come later, with the store release.
- **Questions:** a curated bank, tagged by age band, pal and category, each with a follow-up tip. It ships with the app and updates from Supabase.

## 4. Phases

### Phase 0: Foundations

- **Build:**
  - Expo project set up for web and Android.
  - Design tokens: colours, type, corners and the pals as reusable drawings.
  - Navigation with Today, Questions and Book tabs.
  - A seed bank of about 60 questions.
- **Done when:**
  - The site is live on a Vercel preview link and an APK installs on an Android phone.
  - Both show Today with a real question, correct fonts and colours, and working tabs.

### Phase 1: Smallest complete journey (record and keep one answer)

- **Build:**
  - Add a child: name, birthday and pal.
  - First question, mic permission, recording (with a 2-minute cap), listen back, redo and keep.
  - Save on the device and show it in the Little Book with playback.
  - No account and no upload yet.
- **Done when:**
  - On Android Chrome, iPhone Safari and the APK, you can record Maya's answer, close everything and reopen it, and the answer still plays.
  - Refusing the mic shows "Mic is off" with steps for that browser or phone.

### Phase 2: Flow 1 · First run, complete

- **Build:**
  - Welcome, Meet the pals and Pick your nudge.
  - "Not right now".
  - Account after the first answer (email or Google), with an upload queue that sends the clip once you're signed in.
  - Offline state at sign-up.
  - "I already have an account", which loads the family's Books.
  - "Add to Home Screen" guidance for iPhone.
- **Done when:**
  - A first answer recorded on the website appears in the APK after signing in with the same account, and the reverse.
  - Going offline during sign-up keeps the answer and retries.

### Phase 3: Simulated paywall (end of Flow 1)

- **Build:** the Plans screen, "Start my free week" (unlocks with no charge), "Leaves without paying" (reopens on Plans), and a visible "Test version: no payments" label.
- **Done when:** every tester can get past Plans without paying, and the screens match the prototype.

### Phase 4: Flow 2 · The daily loop

- **Build:**
  - Nudge, Today, Swap (same age band) and Not today.
  - The week of shapes, with no streaks.
  - Transcript with editing.
  - Silent answer, Re-record (choose a take), Recording interrupted (keep the partial clip) and Saved offline.
- **Done when:**
  - The nudge arrives at 6:30pm on Android and on an iPhone with the site on the Home Screen.
  - The transcript appears within a minute.
  - An interrupted recording keeps the clip so far.

### Phase 5: Flow 3 · Several children (and a partner)

- **Build:**
  - Several child profiles with age bands, and pick-one questions for 1–2s.
  - The switch sheet (done, skipped or waiting).
  - One nudge for everyone, and tagging both girls on a single clip.
  - Partner invite into the same family.
- **Done when:**
  - One clip tagged to both girls appears in both Books.
  - One parent on the website and one on the APK see the same switch sheet.

### Phase 6: Flow 4 · Anniversary re-ask

- **Build:**
  - A daily server job that finds answers from one year ago and replaces that day's question.
  - Last year's clip locked until she answers again.
  - Then and now, Saved as a pair, and Snooze until tomorrow.
- **Done when:** with test data back-dated by a year, the re-ask appears, snoozing moves it to the next day, and the pair page plays both clips.

### Phase 7: Flow 5 · Relive and share

- **Build:**
  - Book filters, memory detail and favourites.
  - Family invites, using the phone's share sheet on Android and the web share or copy link in browsers.
  - Private links, plus switching a link off.
  - Grandparents' listening page on the same site, hearts, and "Join the family" with listen and react only.
  - Empty Book and offline playback states.
- **Done when:**
  - A link opens and plays on any phone with nothing installed.
  - A heart shows on the parent's memory.
  - A switched-off link shows "no longer shared".

### Phase 8: Flow 6 · Subscription lifecycle (simulated)

- **Build:**
  - Day-5 reminder and the Your plan screen.
  - Plan ends, Still yours (with Download everything), Win-back, Payment didn't go through, and Pick up again, all driven by a test "plan status" switch in a hidden tester menu.
- **Done when:**
  - Each screen can be reached by changing the test status.
  - "Download everything" really exports all clips as a zip.

### Phase 9: Test release

- **Build:**
  - Production site on Vercel, with an optional custom domain.
  - Final APK and a share link, plus an in-app feedback button that sends a short form to Supabase.
  - A one-page tester guide: how to install the APK, how to add the site to the iPhone Home Screen, and what to try.
  - A basic privacy note for families.
- **Done when:** 5–10 friend families use it for a week with no lost answers, and their feedback is collected in one place.

## 5. From simulated to real

- **Recording:** the static timer and waveform become real capture through one component: `expo-audio` on Android and MediaRecorder on the web, with a hard 2-minute stop.
- **Transcripts:** typed sample quotes become real speech-to-text after upload, editable by the parent.
- **Saving:** "Saved" screens become a write to the device first, then a queued upload with retries.
- **Nudges:**
  - The drawn lock screens become local notifications on Android and web push on iPhone (Home Screen only).
  - Without push, Today still shows the question when opened.
- **Paywall:** stays simulated in this step. Store billing comes with the App Store and Play release.
- **Sharing:** "Sent to Grandma Jo" becomes a real private link, served by the same Vercel site.
- **Settings jump:** in the Version 1 prototype, "Open Settings" goes straight back to Record. In the real app:
  - On Android, it opens the app's settings.
  - On the web, it shows short steps for that browser to re-allow the mic, then checks again.

## 6. Data, permissions and services (only where the experience needs them)

- **Data:** family, parents, children (name, birthday, pal), questions, answers (audio, transcript, child tags, date, age at the time), share links, family members, reactions, nudge time, test plan status, tester feedback.
- **Permissions:** microphone (to record) and notifications (optional, for the nudge). No contacts, location or photos.
- **Sign-in:** email or Google, only after the first saved answer.
- **Storage:** on the device first, then Supabase private storage. Audio is never public, and links are revocable.
- **Services and cost for this step:**
  - Vercel (free)
  - Supabase (free tier)
  - EAS Build and Update (free monthly allowance)
  - Speech-to-text API (a few dollars a month at most)
  - No Apple or Google developer accounts needed

## 7. Checks for every phase

- **Navigation:** every button leads somewhere, including the browser back button and Android's back button. The prototype has these dead ends to resolve:
  - "I already have an account"
  - "Add another child"
  - "Do it later"
  - "Play Maya's first answer"
  - the Questions tab
- **Recovery:** offline, phone call mid-record, browser tab closed mid-record, app killed mid-record, mic refused and notifications refused.
- **Persistence:** an answer survives:
  - a page reload
  - clearing the browser cache (after sign-in)
  - reinstalling the APK
  - switching between the website and the APK
- **Platform:**
  - Test on: iPhone Safari (in a tab and from the Home Screen), Android Chrome, the Android APK, and desktop Chrome for grandparents.
  - Check small screens (375 px wide) and larger text settings.

## 8. What the prototype can't tell us

- How well the mic picks up a toddler in a noisy kitchen, in a browser and in the APK.
- How Safari handles recording when the phone locks or another app interrupts.
- Whether iPhone testers will actually add the site to their Home Screen, which they need to do to get nudges.
- How accurate transcription is for 1–3-year-olds.
- Whether "about a minute" for First run holds with real parents.
- Whether the questions are actually good. This needs real families testing the bank.

## 9. Known prototype issues

- No Connection (1.17) can't be reached by clicking.
- Allowing or refusing alerts both continue, because no different behaviour is defined.
- No Questions tab, settings, partner invite, or transcript editing after saving.
- The four open flow questions were answered in the screens, but haven't been confirmed in `user-flows.md`:
  - switch child by avatar
  - read-aloud button
  - share one memory at a time
  - one question a day with Swap

## 10. Open decisions (with recommendations)

- **Design version:** Version 2. It's cleaner, and every flow already exists in it.
- **App technology:** Expo for web and Android from one codebase. Add the iPhone native build later, with TestFlight.
- **Backend:** Supabase free tier, with Firebase as the alternative.
- **Sign-in for testers:** email (magic link) and Google. Add Apple later.
- **Transcription provider:** test a few speech-to-text services on real toddler recordings before choosing.
- **Scope for the first testers:** Phases 0–4 plus 7. Flows 4 and 6 work through the tester menu, since they depend on time passing.
- **Custom domain:** optional. A Vercel address is fine for friends.
- **After testing:** the $99 Apple account plus TestFlight for iPhone testers, then the App Store, Google Play and real billing.
