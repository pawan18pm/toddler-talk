# toddler talk: privacy note and consent (DRAFT for review)

Status: **wording approved by the user, 10 Dec 2026; built on Day 3** (`src/legal/privacyNote.ts`, version `2026-12-10`). Still a 🔒 item at GATE 3 for the small wording changes listed at the end, and the contact email is still a placeholder. This is not legal advice; check it before public launch (security-checklist §6).

Where it appears: at account creation (Day 3 sign-up), before the first family is created. The parent must tick the consent box to continue. Each line below is a fact the app really does. Nothing here promises more than the code does.

---

## Consent box (tick to continue)

☐ I'm this child's parent or guardian, and I agree to the privacy note below.

## Privacy note

**What we keep**
- Your name, your child's first name, birthday and pal (their avatar).
- Each answer your child gives: the recording, and the words once they're written down.
- Which questions you were asked, and which answers you starred or shared.

**Where it's kept**
- On your phone, and on our server in India (Supabase, Mumbai), so it can be backed up and seen on another phone when you sign in.

**Who can hear it**
- You, the parent, see everything for your family.
- Anyone you invite to your family circle sees only answers you choose to share with them.
- Someone with a share link you make sees only that one answer, until you switch the link off.
- We don't sell your family's data, and we don't show it to advertisers. (User chose to include this, 10 Dec.)

**Transcription** (made current 11 Dec, version `2026-12-11`)
- Once an answer is backed up, an outside service, Groq, writes out its words with speech-to-text. We ask it for English only.
- To do this, your child's audio is sent to Groq, which processes it in the United States. Groq doesn't keep the audio or the words afterwards, and doesn't use them to train its AI.
- You can change the words at any time with Edit words. The recording itself is never changed.

**The daily nudge** (added 11 Dec, version `2026-12-11.2`)
- If you turn on the daily nudge, we keep your nudge time and an address your browser makes so we can send alerts to it.
- Each nudge names your child and tonight's question. It travels through your phone's alert service (Google on Android, Apple on iPhone), encrypted so only your phone can read it.
- You can turn the nudge off at any time from the gear on Today.

**How long we keep it, and how to delete**
- You can delete any answer, or your whole account, from Settings (Slice 6).
- When you delete your account, we wait 30 days (in case you change your mind), then delete your family's answers, recordings and details for good.

**Questions about your data**
- Email: [PRIVACY CONTACT EMAIL]

---

## Notes for the reviewer (not shown in the app)

- The consent box stays unticked until the parent taps it. Continue is greyed out until then.
- Transcription (Groq) only starts in Slice 2. Day 3 doesn't send audio to Groq, so the Groq line should be shown on Day 3 only if you want it to say "later", as drafted above. Your call.
- Delete-account and Settings exist as tester-only or Later items. The note mentions Settings (Slice 6) so it stays true when they ship. Before then, say how to ask us to delete (the contact email).
- The contact email is a placeholder. Don't use a personal address in the app; use a project address you're happy to publish.
- Plain language only. No "she/her" in the note (CLAUDE.md design rules).

## Decisions (10 Dec 2026)

1. Wording approved.
2. Contact email: a new project Gmail, not yet created. The app shows `[PRIVACY CONTACT EMAIL]` until then; it must be filled before testers start.
3. Groq line on Day 3: kept, saying it comes in a later update.
4. No-selling, no-ads line: included.

## Wording changed while building (for GATE 3)

- Deletion: "You'll be able to delete … from Settings. Until then, email us and we'll do it for you." (Settings isn't built yet.)
- Transcription section written in future tense, as nothing is sent to Groq on Day 3.
- The bracketed note about Groq's own retention was left out of the in-app text.

## Transcription goes live (11 Dec 2026) 🔒 for GATE 3

- Section retitled "Transcription", in the present tense. Version bumped to `2026-12-11`. Families who agreed to `2026-12-10` aren't asked again: that version already named Groq as coming (decided by the user, 11 Dec).
- Groq's terms, checked 11 Dec (console.groq.com/docs/your-data, Services Agreement §4.2, DPA §8.1):
  - By default, no inputs or outputs are kept for inference, transcription included. The exception: up to 30 days of logs when Groq troubleshoots reliability or investigates abuse.
  - **Zero Data Retention** (Data Controls) turns that exception off, and is open to all customers. "Groq doesn't keep the audio" is only true with ZDR on. **Turn it on when you create the key (Y8).**
  - Groq may not train on inputs or outputs unless the customer allows it.
  - Data is kept in US Google Cloud buckets. Processing is in the US and other subprocessor countries, so the note says "processes it in the United States".
- Not legal advice. Check before public launch (security-checklist §6).

## The daily nudge goes live (11 Dec 2026) 🔒 for GATE 3

- New section "The daily nudge". Version bumped to `2026-12-11.2`. No re-ask, as with transcription (the app has no re-ask; families who agreed to an earlier version keep that record).
- What's stored: the nudge time and moments (on `families`), and each parent's browser push address (`push_subscriptions`: endpoint and the browser's two public encryption values). Removed when the browser drops it or alerts are switched off.
- Web Push content is encrypted end to end for the browser (RFC 8291), so Google's (FCM) and Apple's push services pass it on without being able to read the child's name or the question. They do see that a message was sent to that address, and when.
- Not legal advice. Check before public launch (security-checklist §6).
