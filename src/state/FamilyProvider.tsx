import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { dateKey, now } from '@/lib/now';
import type { PalName } from '@/pals/Pal';
import { pickTodaysQuestion, type PickedQuestion } from '@/questions/pick';
import { recorder } from '@/recording/recorder';
import type { StartResult, Take } from '@/recording/types';
import { localStore } from '@/storage/localStore';
import type { Answer, Child, Family } from '@/storage/types';

/**
 * The family as this phone knows it: children and saved answers, loaded from
 * the phone's storage when the app opens. Plain React state, no library.
 *
 * It also carries the recording in progress: which child and question, and
 * the take waiting for "Keep it" (held in memory until then).
 */
export type RecordingSession = {
  childId: string;
  question: PickedQuestion;
  /** Where Cancel goes back to. */
  from: 'first-question' | 'today';
  startedAt: number;
};

type NewChild = { name: string; birthday: string; pal: PalName };

type FamilyState = {
  loading: boolean;
  family: Family | null;
  children: Child[];
  answers: Answer[];
  addChild(input: NewChild): Promise<Child>;
  /** Today's question for a child: fixed for the whole day, even after it's answered. */
  todaysQuestion(child: Child): PickedQuestion;
  /** The answer this child saved today, if any. */
  answerToday(child: Child): Answer | undefined;
  session: RecordingSession | null;
  pendingTake: Take | null;
  /** Asks for the mic (on first use) and starts recording. */
  startRecording(input: Omit<RecordingSession, 'startedAt'>): Promise<StartResult>;
  stopRecording(): Promise<Take | null>;
  cancelRecording(): void;
  /** Saves the take on the phone. Resolves once the browser confirms it's written. */
  keepTake(): Promise<Answer>;
};

const FamilyContext = createContext<FamilyState | null>(null);

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function FamilyProvider({ children: content }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [family, setFamily] = useState<Family | null>(null);
  const [kids, setKids] = useState<Child[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [session, setSession] = useState<RecordingSession | null>(null);
  const [pendingTake, setPendingTake] = useState<Take | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [f, c, a] = await Promise.all([localStore.getFamily(), localStore.listChildren(), localStore.listAnswers()]);
        if (!alive) return;
        setFamily(f);
        setKids(c);
        setAnswers(a);
      } catch {
        // Storage unavailable (e.g. a private window that blocks it): start empty.
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // If the screen locks mid-recording, keep what was recorded and go to "Keep it?".
  useEffect(() => {
    recorder.onInterrupted((take) => {
      if (take) setPendingTake(take);
    });
    return () => recorder.onInterrupted(null);
  }, []);

  const addChild = useCallback(
    async (input: NewChild) => {
      let f = family;
      if (!f) {
        f = { id: 'family', createdAt: now().toISOString() };
        await localStore.saveFamily(f);
        setFamily(f);
        void localStore.requestPersistence();
      }
      const child: Child = { id: newId(), name: input.name.trim(), birthday: input.birthday, pal: input.pal, order: kids.length };
      await localStore.saveChild(child);
      setKids((prev) => [...prev, child]);
      return child;
    },
    [family, kids.length],
  );

  const answerToday = useCallback(
    (child: Child) => {
      const today = dateKey(now());
      return answers.find((a) => a.childId === child.id && a.dateKey === today);
    },
    [answers],
  );

  const todaysQuestion = useCallback(
    (child: Child) => {
      const today = dateKey(now());
      return pickTodaysQuestion({
        childId: child.id,
        childName: child.name,
        birthday: child.birthday,
        // Only earlier days count, so today's pick doesn't change once it's answered.
        answeredIds: answers.filter((a) => a.childId === child.id && a.dateKey !== today).map((a) => a.questionId),
        childCount: kids.length,
        on: now(),
      });
    },
    [answers, kids.length],
  );

  const startRecording = useCallback(async (input: Omit<RecordingSession, 'startedAt'>) => {
    setPendingTake(null);
    const result = await recorder.start();
    setSession({ ...input, startedAt: Date.now() });
    return result;
  }, []);

  const stopRecording = useCallback(async () => {
    const take = await recorder.stop();
    setPendingTake(take);
    return take;
  }, []);

  const cancelRecording = useCallback(() => {
    recorder.cancel();
    setPendingTake(null);
  }, []);

  const keepTake = useCallback(async () => {
    if (!session || !pendingTake) throw new Error('Nothing to keep');
    const child = kids.find((k) => k.id === session.childId);
    if (!child) throw new Error('Child not found');
    const when = now();
    const answer: Answer = {
      id: newId(),
      childId: child.id,
      questionId: session.question.id,
      questionText: session.question.askText,
      dateKey: dateKey(when),
      recordedAt: when.toISOString(),
      ageYears: session.question.ageYears,
      durationMs: pendingTake.durationMs,
      mimeType: pendingTake.mimeType,
      audio: pendingTake.audio,
      favourite: false,
    };
    await localStore.saveAnswer(answer);
    setAnswers((prev) => [...prev, answer]);
    setPendingTake(null);
    return answer;
  }, [session, pendingTake, kids]);

  const value = useMemo<FamilyState>(
    () => ({
      loading,
      family,
      children: kids,
      answers,
      addChild,
      todaysQuestion,
      answerToday,
      session,
      pendingTake,
      startRecording,
      stopRecording,
      cancelRecording,
      keepTake,
    }),
    [loading, family, kids, answers, addChild, todaysQuestion, answerToday, session, pendingTake, startRecording, stopRecording, cancelRecording, keepTake],
  );

  return <FamilyContext.Provider value={value}>{content}</FamilyContext.Provider>;
}

export function useFamily(): FamilyState {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error('useFamily must be used inside FamilyProvider');
  return ctx;
}
