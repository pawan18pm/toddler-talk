# toddler talk: security checklist

Status: **approved 6 Dec 2026** (with the architecture). This app stores children's voices, names and birthdays. Treat every item as required before real families use it. Each slice in the build plan ticks the items it touches. 🔒 = needs your explicit review when it's built.

## 1. Auth and sessions 🔒

- [ ] Sign-in is only Google and a 6-digit email code, through Supabase Auth. No passwords stored by us.
- [ ] Android: the session is encrypted, with its key in `expo-secure-store` (Supabase's Expo pattern). Web: Supabase's default browser storage, protected by the Content Security Policy below.
- [ ] Email codes are 6 digits, expire within 10 minutes, work once, and are rate-limited per email.
- [ ] The Google OAuth redirect allow-list holds only our app scheme, our production domain and Vercel preview domains.
- [ ] Partner and family invites are accepted on the server, checking: the token hash matches, the invite is still `invited`, and (for a partner) the signed-in email matches the invite email.
- [ ] A removed family member loses access at once: RLS checks `removed_at`, and their share links are switched off.
- [ ] Sign-out deletes cached clips and local data from the phone, but only after pending recordings have uploaded. Otherwise it warns.
- [ ] Account deletion: 30-day grace, then rows **and** storage files are deleted by the job, and a test proves both are gone.
- [ ] The tester menu only appears for `is_tester_family`, and the server rejects tester actions from other families.
- [ ] Rate limits on Supabase Auth (built in) stay on. Magic-link sends are limited per email.

## 2. Data exposure 🔒

- [ ] **Row Level Security is on for every table,** with no exceptions. A migration check fails the build if a table has RLS off.
- [ ] Each policy has an automated test: a parent from **another family** can't read, write or list the data, and a `family` member can't read unshared answers.
- [ ] The audio bucket is **private.** Audio is only reachable through signed links that expire within 1 hour.
- [ ] Storage paths start with the family ID, and storage policies check it.
- [ ] Share-link tokens are 128-bit random (`crypto.randomUUID()` or 16 random bytes). Only the SHA-256 hash is stored. They're never in logs or analytics.
- [ ] Grandma's page (`/l/[token]`): `noindex, nofollow`, no download button, no other memories, no family or child details beyond the first name. The rich link preview (for WhatsApp) shows the pal card only, never the words or audio.
- [ ] A switched-off link returns the kind "no longer shared" page with no hint the memory exists.
- [ ] The Supabase **service role key** is used only in Edge Functions, never in the app. Nothing secret uses the `EXPO_PUBLIC_` prefix (those values ship inside the APK and website). A build check searches the app bundle for the key.
- [ ] `events` never contains child names, birthdays or transcripts. `feedback` is read by parents' own consent only.
- [ ] Logs (Vercel, Supabase) don't print request bodies, tokens or transcripts.
- [ ] Transcription sends audio to the provider over HTTPS, for one purpose. The provider is named in the privacy note, and its data-retention terms are checked before launch.
- [ ] Data lives in Supabase's Mumbai region and Vercel functions run in Mumbai.

## 3. Input validation

- [ ] Every server route and Edge Function validates its input with Zod: types, lengths and allowed values.
- [ ] Names ≤ 40 characters. Transcripts ≤ 2,000. Relationship and pal are enums only.
- [ ] Birthday: a real date, not in the future, child under 6.
- [ ] Uploads: `audio/mp4` or `audio/webm` only, ≤ 3 MB, ≤ 2 minutes 5 seconds. Checked by the storage policy **and** the Edge Function that creates the answer.
- [ ] Recording and answer IDs from the phone must be valid UUIDs, and can't overwrite another family's row.
- [ ] Transcripts and names are shown as text, never as HTML. No `dangerouslySetInnerHTML` anywhere.
- [ ] Website security headers (set in `vercel.json`): a Content Security Policy (self, Supabase), `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` allowing the microphone for our own site only.
- [ ] Android: only the permissions the flows need are declared (microphone, notifications). No contacts, location, storage or camera. Local audio lives in the app's private folder.
- [ ] Deep links into the app (Google sign-in return, invites) are validated before acting on them.
- [ ] Share pages and invite acceptance are rate-limited (simple per-IP limit), so tokens can't be guessed at speed.

## 4. Secrets 🔒

- [ ] Secrets in Supabase secrets and EAS/Vercel environment settings only: service role key, VAPID private key, transcription API key, SMTP password, Google OAuth client secret.
- [ ] `.env.local` and `.env*` are in `.gitignore` from the first commit. An `.env.example` lists names with no values.
- [ ] GitHub secret scanning is on for the repo.
- [ ] The Android signing key is created and stored by EAS, with a downloaded backup kept outside the repo. `*.keystore` and `*.jks` are in `.gitignore`.
- [ ] Any leaked key is rotated the same day, and the rotation is noted in `decisions.md`.

## 5. Dependency risks

- [ ] Keep to the list in `architecture.md`. Each new package needs a reason in `decisions.md`.
- [ ] Prefer packages that are widely used and actively maintained. Check before adding.
- [ ] `package-lock.json` is committed. Install with `npm ci` in builds.
- [ ] Dependabot alerts are on. `npm audit` runs before each slice is marked done.
- [ ] No package gets the service role key or runs on the server unless it's needed there.
- [ ] AI-written code that touches auth, RLS, storage or share links is read and explained to you before merging.

## 6. Children's data and Indian law (DPDP Act 2023) 🔒

*This is a practical checklist, not legal advice. Have it checked before the public launch.*

- [ ] At account creation, the parent confirms they're the parent or guardian, and agrees to a short, plain privacy note (what's stored, where, who hears it, the transcription provider, how to delete).
- [ ] No tracking, behavioural monitoring or targeted ads aimed at children. No third-party analytics.
- [ ] Parents can download everything and delete everything (Flows 6 and 7).
- [ ] We collect only what the flows need: no contacts, location or photos.
- [ ] A contact email for privacy requests is in the privacy note.

## 7. Before each slice is marked done

- [ ] The RLS tests for any new table pass.
- [ ] No secrets appear in the client bundle or the repo.
- [ ] Every 🔒 change in the slice has been shown to you and approved.
