import { dateKey } from '@/lib/now';
import { QUESTIONS_BY_ID } from '@/questions/bank';
import { ageInYears, fillName } from '@/questions/pick';
import type { Answer, Child, Family } from '@/storage/types';

/**
 * 🔒 The "Try the demo" family. Built into the app: it never comes from or goes
 * to a server, and it's only ever held in memory (see storage/memoryStore.ts).
 *
 * Dates are worked out from the day the demo opens, so Maya is always 3 and
 * her answers are always from the last two weeks. Today is left unanswered,
 * so a visitor can try Swap and a recording.
 *
 * Clips live in public/demo/ and are served from our own site.
 */
export const DEMO_CHILD_NAME = 'Maya';

/** [days ago, question id, words, favourite, clip length in ms (measured from public/demo)] */
const ENTRIES: [number, string, string, boolean, number][] = [
  [1, 'Q35', 'The moon! With Nani.', true, 7100],
  [2, 'Q39', 'Yummy! I eat it all.', false, 6250],
  [3, 'Q44', 'Love is big hugs.', true, 5300],
  [5, 'Q37', 'Under my bed!', false, 3200],
  [6, 'Q41', 'A doggy-elephant. Woof-toot!', false, 3000],
  [8, 'Q45', 'From the sky.', true, 2950],
  [10, 'Q31', 'Big slide! Mumma holds me.', false, 4350],
  [12, 'Q43', 'Because eyes are tired.', false, 5050],
];

function daysAgo(on: Date, n: number, hour = 18, minute = 30): Date {
  return new Date(on.getFullYear(), on.getMonth(), on.getDate() - n, hour, minute);
}

export function sampleFamily(on: Date): { family: Family; children: Child[]; answers: Answer[] } {
  // Three years and four months old today.
  const born = new Date(on.getFullYear() - 3, on.getMonth() - 4, Math.min(on.getDate(), 28));
  const child: Child = { id: 'demo-maya', name: DEMO_CHILD_NAME, birthday: dateKey(born), pal: 'tri', order: 0 };

  const answers: Answer[] = ENTRIES.map(([ago, questionId, words, favourite, durationMs], i) => {
    const when = daysAgo(on, ago);
    const q = QUESTIONS_BY_ID[questionId];
    return {
      id: `demo-${i + 1}`,
      childId: child.id,
      questionId,
      questionText: fillName(q.text, child.name),
      dateKey: dateKey(when),
      recordedAt: when.toISOString(),
      ageYears: ageInYears(child.birthday, when),
      durationMs,
      mimeType: 'audio/mp4',
      audioUri: `/demo/demo-${String(i + 1).padStart(2, '0')}.m4a`,
      words,
      favourite,
    };
  });

  return {
    family: { id: 'family', createdAt: daysAgo(on, 13, 9, 0).toISOString() },
    children: [child],
    answers,
  };
}
