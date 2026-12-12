import { dateKey } from '@/lib/now';
import { pickTodaysQuestion } from '@/questions/pick';
import type { Answer, Child } from '@/storage/types';

/**
 * The next 7 days of questions per child, as the phone would pick them, so
 * the server can name tonight's question in the nudge (story 2.1 AC1).
 * Questions are picked on the phone; the server only reads this copy.
 */
export type DayQuestion = {
  childId: string;
  /** "2026-12-11", the family's own calendar day. */
  forDate: string;
  questionId: string;
  source: 'daily' | 'swap';
  status: 'waiting' | 'answered';
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const WEEK_DAYS = 7;

/**
 * @param today the phone's now()
 * @param onScreen today's question per child id, after any swaps (from Today)
 */
export function weekOfQuestions(
  children: Child[],
  answers: Answer[],
  today: Date,
  onScreen: Record<string, { questionId: string; swapped: boolean }>,
): DayQuestion[] {
  const rows: DayQuestion[] = [];
  const todayKey = dateKey(today);
  for (const child of children) {
    // Children that can't go to the server (demo ids) are left out.
    if (!UUID.test(child.id)) continue;
    const mine = answers.filter((a) => a.childId === child.id);
    for (let i = 0; i < WEEK_DAYS; i++) {
      const on = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i, 12);
      const key = dateKey(on);
      if (key === todayKey) {
        const saved = mine.find((a) => a.dateKey === todayKey);
        if (saved) {
          rows.push({ childId: child.id, forDate: key, questionId: saved.questionId, source: 'daily', status: 'answered' });
          continue;
        }
        const shown = onScreen[child.id];
        if (shown) {
          rows.push({ childId: child.id, forDate: key, questionId: shown.questionId, source: shown.swapped ? 'swap' : 'daily', status: 'waiting' });
          continue;
        }
      }
      const picked = pickTodaysQuestion({
        childId: child.id,
        childName: child.name,
        birthday: child.birthday,
        // Same rule as Today: only answers from before that day count.
        answeredIds: mine.filter((a) => a.dateKey < key).map((a) => a.questionId),
        childCount: children.length,
        on,
      });
      rows.push({ childId: child.id, forDate: key, questionId: picked.id, source: 'daily', status: 'waiting' });
    }
  }
  return rows;
}
