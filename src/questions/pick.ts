import { daysBetween, dateKey } from '@/lib/now';
import type { PalName } from '@/pals/Pal';

import { QUESTIONS, type AgeBand, type Question } from './bank';

/** The four pals take turns, one a day, in this order. */
export const PAL_ROTATION: PalName[] = ['bloop', 'tri', 'squish', 'arch'];

/** Whole years old on a given day. */
export function ageInYears(birthday: string, on: Date): number {
  const [y, m, d] = birthday.split('-').map(Number);
  let age = on.getFullYear() - y;
  const beforeBirthday = on.getMonth() + 1 < m || (on.getMonth() + 1 === m && on.getDate() < d);
  if (beforeBirthday) age -= 1;
  return Math.max(0, age);
}

/** Decision 17: yearly bands. Under 2 → 1–2, 4 and over → 4–5. */
export function ageBand(ageYears: number): AgeBand {
  if (ageYears < 2) return '1-2';
  if (ageYears < 3) return '2-3';
  if (ageYears < 4) return '3-4';
  return '4-5';
}

/** "Age 3 · questions for 3–4s" on Add your child. */
export function ageLine(ageYears: number): string {
  const band = ageBand(ageYears).replace('-', '–');
  return `${ageYears < 1 ? 'Under 1' : `Age ${ageYears}`} · questions for ${band}s`;
}

export function ageLabel(ageYears: number): string {
  return ageYears < 1 ? 'Under 1' : `Age ${ageYears}`;
}

/** Fill {name} in a tip or question. Never "she" or "her" (decision 40). */
export function fillName(text: string, name: string): string {
  return text.split('{name}').join(name);
}

/** Small, stable hash so the same child on the same day gets the same pick. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type PickInput = {
  childId: string;
  childName: string;
  birthday: string;
  /** Question ids this child has already answered. */
  answeredIds: string[];
  /** Number of children in the family (Q33 needs a sibling). */
  childCount: number;
  on: Date;
};

export type PickedQuestion = Question & { askText: string; askTip: string; ageYears: number };

/**
 * Today's question for one child.
 * - The birthday sets the age band.
 * - The pals take turns by calendar day (Bloop, Tri, Squish, Arch).
 * - Same child + same day = same question, so reopening the app shows the same one.
 * - Already answered questions are skipped (if all of a pal's are answered, any in the band).
 */
export function pickTodaysQuestion(input: PickInput): PickedQuestion {
  const ageYears = ageInYears(input.birthday, input.on);
  const band = ageBand(ageYears);
  const dayNumber = daysBetween(new Date(2026, 0, 1), input.on);
  const pal = PAL_ROTATION[((dayNumber % 4) + 4) % 4];

  const inBand = QUESTIONS.filter((x) => x.band === band && (!x.siblingsOnly || input.childCount > 1));
  const unanswered = inBand.filter((x) => !input.answeredIds.includes(x.id));
  const pool = [unanswered.filter((x) => x.pal === pal), unanswered, inBand.filter((x) => x.pal === pal), inBand].find(
    (list) => list.length > 0,
  )!;

  const chosen = pool[hash(`${input.childId}|${dateKey(input.on)}`) % pool.length];
  return asked(chosen, input.childName, ageYears);
}

function asked(q: Question, childName: string, ageYears: number): PickedQuestion {
  return { ...q, askText: fillName(q.text, childName), askTip: fillName(q.tip, childName), ageYears };
}

/**
 * Swap (story 2.2 AC3): another question from the same age band, hosted by
 * the next pal in the rotation. Never one already shown today, and answered
 * ones only when nothing else is left.
 * `shownIds` is every question shown today, in order; the last is on screen.
 */
export function swapQuestion(input: PickInput, shownIds: string[]): PickedQuestion {
  const ageYears = ageInYears(input.birthday, input.on);
  const band = ageBand(ageYears);
  const current = QUESTIONS.find((x) => x.id === shownIds[shownIds.length - 1]);
  const start = current ? PAL_ROTATION.indexOf(current.pal) + 1 : 0;
  const palOrder = [0, 1, 2, 3].map((i) => PAL_ROTATION[(start + i) % 4]);

  const inBand = QUESTIONS.filter((x) => x.band === band && (!x.siblingsOnly || input.childCount > 1));
  const fresh = inBand.filter((x) => !shownIds.includes(x.id));
  const unanswered = fresh.filter((x) => !input.answeredIds.includes(x.id));
  const byNextPal = (list: Question[]) => palOrder.map((pal) => list.filter((x) => x.pal === pal)).find((l) => l.length > 0);
  // Everything shown already (a long run of swaps): start over, just not the one on screen.
  const pool = byNextPal(unanswered) ?? byNextPal(fresh) ?? inBand.filter((x) => x.id !== current?.id);

  const chosen = pool[hash(`${input.childId}|${dateKey(input.on)}|${shownIds.length}`) % pool.length];
  return asked(chosen, input.childName, ageYears);
}
