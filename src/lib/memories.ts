import { daysBetween } from '@/lib/now';
import type { PalName } from '@/pals/Pal';
import { QUESTIONS_BY_ID } from '@/questions/bank';
import type { Answer, Child } from '@/storage/types';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The pal that hosted an answer's question (its category). Falls back to the child's pal. */
export function hostPal(answer: Answer, child?: Child): PalName {
  return QUESTIONS_BY_ID[answer.questionId]?.pal ?? child?.pal ?? 'bloop';
}

/** "2026-12-02" → a Date at local midnight. */
function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** On a card (5.1): "Today", "Yesterday", "Monday" this past week, then "Wed 2 Dec". */
export function cardDay(key: string, today: Date): string {
  const day = fromKey(key);
  const ago = daysBetween(day, today);
  if (ago === 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  if (ago > 1 && ago < 7) return WEEKDAYS[day.getDay()];
  return longDay(key);
}

/** On Play a memory (5.2): "Wed 2 Dec". */
export function longDay(key: string): string {
  const day = fromKey(key);
  return `${SHORT_DAYS[day.getDay()]} ${day.getDate()} ${MONTHS[day.getMonth()]}`;
}

/** "12 days of chats · 34 answers saved". Counts only, no streaks. */
export function bookSummary(answers: Answer[]): string {
  if (answers.length === 0) return 'No answers yet';
  const days = new Set(answers.map((a) => a.dateKey)).size;
  return `${days} ${days === 1 ? 'day' : 'days'} of chats · ${answers.length} ${answers.length === 1 ? 'answer' : 'answers'} saved`;
}
