/**
 * The daily nudge's settings and the small sums around them (1.4 Pick your
 * nudge, S.2 Nudge time). Plain logic, no screens, so it's easy to test.
 */

export type Moment = 'dinner' | 'bath' | 'car' | 'bedtime';

/** Order and words for the "Good moments to ask" chips. */
export const MOMENTS: { id: Moment; label: string }[] = [
  { id: 'dinner', label: 'Dinner' },
  { id: 'bath', label: 'Bath' },
  { id: 'car', label: 'In the car' },
  { id: 'bedtime', label: 'Bedtime' },
];

/** What the family picked. `time` null = no nudge ("Skip for now", decision 32). */
export type NudgeSettings = { time: string | null; moments: Moment[] };

/** Story 1.3 AC1: 6:30pm unless the parent changes it. Dinner and bath, as in the prototype. */
export const DEFAULT_TIME = '18:30';
export const DEFAULT_MOMENTS: Moment[] = ['dinner', 'bath'];

/** The − and + buttons move the time by this much. Matches the 15-minute server job. */
export const STEP_MINUTES = 15;

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isTime(value: string): boolean {
  return TIME.test(value);
}

function toMinutes(time: string): number {
  const m = TIME.exec(time);
  if (!m) return 18 * 60 + 30;
  return Number(m[1]) * 60 + Number(m[2]);
}

function fromMinutes(total: number): string {
  const wrapped = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}`;
}

/** One press of − (-1) or + (+1). Snaps to the 15-minute grid and wraps round midnight. */
export function stepTime(time: string, direction: -1 | 1): string {
  const mins = toMinutes(time);
  const snapped = direction > 0 ? Math.floor(mins / STEP_MINUTES) * STEP_MINUTES + STEP_MINUTES : Math.ceil(mins / STEP_MINUTES) * STEP_MINUTES - STEP_MINUTES;
  return fromMinutes(snapped);
}

/** "18:30" → { clock: "6:30", ampm: "pm" }, as the prototypes show it. */
export function clockParts(time: string): { clock: string; ampm: 'am' | 'pm' } {
  const mins = toMinutes(time);
  const h24 = Math.floor(mins / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { clock: `${h12}:${String(mins % 60).padStart(2, '0')}`, ampm: h24 < 12 ? 'am' : 'pm' };
}

/** "6:30pm", for sentences. */
export function clockText(time: string): string {
  const { clock, ampm } = clockParts(time);
  return `${clock}${ampm}`;
}

/** Keeps only known moments, in chip order, once each. */
export function cleanMoments(list: readonly string[]): Moment[] {
  return MOMENTS.map((m) => m.id).filter((id) => list.includes(id));
}

/** Tap a chip: on if it was off, off if it was on. */
export function toggleMoment(list: Moment[], id: Moment): Moment[] {
  return cleanMoments(list.includes(id) ? list.filter((m) => m !== id) : [...list, id]);
}
