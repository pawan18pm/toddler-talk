/**
 * 🔒 The privacy note, approved 10 Dec 2026; Transcription section made current 11 Dec,
 * and The daily nudge added 11 Dec (docs/04-engineering/privacy-note-draft.md).
 * The /privacy page shows it, and the consent line on 1.11 links to it.
 * Change the version whenever the words change: consent is recorded against it.
 * Not legal advice; check before public launch (security-checklist §6).
 */
export const PRIVACY_NOTE_VERSION = '2026-12-11.2';

/** Placeholder until the project's own Gmail exists. Must be filled before testers start. */
export const PRIVACY_CONTACT_EMAIL = '[PRIVACY CONTACT EMAIL]';

export type NoteSection = { title: string; lines: string[] };

export const PRIVACY_NOTE: NoteSection[] = [
  {
    title: 'What we keep',
    lines: [
      'Your name, your child’s first name, birthday and pal (their avatar).',
      'Each answer your child gives: the recording, and the words once they’re written down.',
      'Which questions you were asked, and which answers you starred or shared.',
    ],
  },
  {
    title: 'Where it’s kept',
    lines: [
      'On your phone, and on our server in India (Supabase, Mumbai), so it can be backed up and seen on another phone when you sign in.',
    ],
  },
  {
    title: 'Who can hear it',
    lines: [
      'You, the parent, see everything for your family.',
      'Anyone you invite to your family circle sees only answers you choose to share with them.',
      'Someone with a share link you make sees only that one answer, until you switch the link off.',
      'We don’t sell your family’s data, and we don’t show it to advertisers.',
    ],
  },
  {
    title: 'Transcription',
    lines: [
      'Once an answer is backed up, an outside service, Groq, writes out its words with speech-to-text. We ask it for English only.',
      'To do this, your child’s audio is sent to Groq, which processes it in the United States. Groq doesn’t keep the audio or the words afterwards, and doesn’t use them to train its AI.',
      'You can change the words at any time with Edit words. The recording itself is never changed.',
    ],
  },
  {
    title: 'The daily nudge',
    lines: [
      'If you turn on the daily nudge, we keep your nudge time and an address your browser makes so we can send alerts to it.',
      'Each nudge names your child and tonight’s question. It travels through your phone’s alert service (Google on Android, Apple on iPhone), encrypted so only your phone can read it.',
      'You can turn the nudge off at any time from the gear on Today.',
    ],
  },
  {
    title: 'How long we keep it, and how to delete',
    lines: [
      'You’ll be able to delete any answer, or your whole account, from Settings. Until then, email us and we’ll do it for you.',
      'When you delete your account, we wait 30 days (in case you change your mind), then delete your family’s answers, recordings and details for good.',
    ],
  },
  {
    title: 'Questions about your data',
    lines: [`Email: ${PRIVACY_CONTACT_EMAIL}`],
  },
];
