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

**Transcription (added in a later update)**
- The words for each answer are created by an outside service, Groq, using its speech-to-text. Your child's audio is sent to Groq for this. We ask it for English only.
- [Groq's data-retention terms are checked before launch. Placeholder until then.]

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
