/**
 * Turns Groq Whisper's reply into the words we keep. Plain TypeScript with no
 * imports, so the server function (Deno) and the app's tests (Jest) share it.
 *
 * Why this exists: over silence, Whisper sometimes "hears" words that were
 * never said ("Thank you.", "Thanks for watching!"). Toddlers pause a lot, so
 * we drop the parts Whisper itself thinks were probably not speech. If nothing
 * is left, the answer gets empty words and the app says "No words caught"
 * instead of showing something the child never said.
 */

export type WhisperSegment = { text: string; no_speech_prob?: number; avg_logprob?: number };
export type WhisperReply = { text?: string; segments?: WhisperSegment[] };

/** Most words we keep (the database allows 2,000 characters). */
export const MAX_WORDS = 2000;

/** Whisper's own guess that a segment was silence or noise, above which we drop it. */
const SILENCE = 0.6;

/** Phrases Whisper is known to invent over silence. Dropped when they come with any doubt. */
const PHANTOMS = new Set([
  'thank you',
  'thank you.',
  'thanks for watching',
  'thanks for watching!',
  'thank you for watching',
  'thank you for watching.',
  'bye',
  'bye.',
  'you',
  'so',
  '...',
]);

function isPhantom(s: WhisperSegment): boolean {
  return PHANTOMS.has(s.text.trim().toLowerCase()) && (s.no_speech_prob ?? 0) >= 0.2;
}

export function cleanTranscript(reply: WhisperReply): string {
  const kept = reply.segments
    ? reply.segments.filter((s) => (s.no_speech_prob ?? 0) < SILENCE && !isPhantom(s)).map((s) => s.text)
    : [reply.text ?? ''];
  const words = kept.join(' ').replace(/\s+/g, ' ').trim();
  return words.length > MAX_WORDS ? words.slice(0, MAX_WORDS).trimEnd() : words;
}
