/**
 * send-nudges, the plain logic: who is due, and what the nudge says.
 * No database or network here, so Jest can test it (like transcribe/clean.ts).
 */

/** Runs every 15 minutes; a family is due for up to an hour after its time, in case a run is missed. */
export const DUE_WINDOW_MINUTES = 60;
/** Longest body we send; the nudge is one line on a lock screen. */
export const MAX_BODY = 200;

/** The family's own date and minute of the day, in their time zone. */
export function localClock(now: Date, timeZone: string): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

/** "18:30" or "18:30:00" → minutes after midnight. null if it isn't a time. */
export function timeToMinutes(time: string): number | null {
  const m = /^([01]\d|2[0-3]):([0-5]\d)(:\d\d)?$/.exec(time);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** Is the nudge time in the last hour of the family's day so far? (Never before the time.) */
export function isDue(nudgeTime: string, clockMinutes: number): boolean {
  const at = timeToMinutes(nudgeTime);
  if (at === null) return false;
  const late = clockMinutes - at;
  return late >= 0 && late < DUE_WINDOW_MINUTES;
}

const MOMENT_WORDS: Record<string, string> = { dinner: 'dinner', bath: 'bath time', car: 'the car', bedtime: 'bedtime' };
const PAL_NAMES: Record<string, string> = { bloop: 'Bloop', tri: 'Tri', squish: 'Squish', arch: 'Arch' };

/** One of the family's good moments, taking turns by day (so the nudge doesn't always say dinner). */
export function pickMoment(moments: readonly string[], date: string): string | null {
  const known = moments.filter((m) => m in MOMENT_WORDS);
  if (known.length === 0) return null;
  const day = Number(date.slice(8, 10)) || 0;
  return known[day % known.length];
}

export type ChildTonight = {
  name: string;
  /** Tonight's question as the phone picked it, or null if the phone hasn't sent it. */
  question: { text: string; pal: string } | null;
  answered: boolean;
};

function names(list: string[]): string {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

/**
 * What the nudge says (2.1 The nudge, 3.1 One nudge for all). The child's name,
 * never "she/her". null = every child has answered today, so no nudge.
 */
export function nudgeText(children: ChildTonight[], moment: string | null): { title: string; body: string } | null {
  const waiting = children.filter((c) => !c.answered);
  if (waiting.length === 0) return null;
  const title = moment ? `A good one for ${MOMENT_WORDS[moment]} tonight` : 'Tonight’s question is ready';
  let body: string;
  if (waiting.length > 1) {
    body = `${waiting.length} questions waiting, ${names(waiting.map((c) => c.name))}.`;
  } else {
    const c = waiting[0];
    const pal = c.question ? PAL_NAMES[c.question.pal] : undefined;
    body =
      c.question && pal
        ? `${pal} wants to ask ${c.name}: “${c.question.text.split('{name}').join(c.name)}”`
        : `Tonight’s question for ${c.name} is waiting.`;
  }
  return { title, body: body.length > MAX_BODY ? `${body.slice(0, MAX_BODY - 1)}…` : body };
}
