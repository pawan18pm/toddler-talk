import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { supabase } from '@/backend/supabase';
import { supabaseBackend } from '@/backup/supabaseBackend';
import { supabaseNudgeBackend, syncNudge } from '@/backup/nudgeSync';
import { connectFamily, hasUnsentEdit, isOffline, notBackedUp, syncFamily, waitingForWords } from '@/backup/sync';
import { PRIVACY_NOTE_VERSION } from '@/legal/privacyNote';

import { sampleFamily } from '@/demo/sampleFamily';
import { dateKey, now } from '@/lib/now';
import { notifications } from '@/notifications/notifications';
import type { NudgeSettings } from '@/notifications/nudgeTime';
import { weekOfQuestions } from '@/notifications/week';
import type { PalName } from '@/pals/Pal';
import { QUESTIONS_BY_ID } from '@/questions/bank';
import { fillName, pickTodaysQuestion, swapQuestion, type PickedQuestion, type PickInput } from '@/questions/pick';
import { recorder } from '@/recording/recorder';
import type { StartResult, Take } from '@/recording/types';
import { localStore } from '@/storage/localStore';
import { createMemoryStore } from '@/storage/memoryStore';
import type { Answer, Child, Family, LocalStore } from '@/storage/types';

import { useAccount } from './AccountProvider';

/**
 * The family as this phone knows it: children and saved answers, loaded from
 * the phone's storage when the app opens. Plain React state, no library.
 *
 * It also carries the recording in progress: which child and question, and
 * the take waiting for "Keep it" (held in memory until then).
 *
 * 🔒 Two modes. "family" reads and writes the phone's own storage. "demo"
 * (Try the demo) reads and writes a separate in-memory store holding the
 * sample family. Every read and write goes through `store`, so in the demo
 * nothing reaches the phone's storage, and the family's answers are never
 * loaded into the demo.
 */
export type RecordingSession = {
  childId: string;
  question: PickedQuestion;
  /** Where Cancel goes back to. */
  from: 'first-question' | 'today';
  startedAt: number;
};

type NewChild = { name: string; birthday: string; pal: PalName };

export type Mode = 'family' | 'demo';

/** How a back-up attempt ended, for the screens to show. */
export type BackupOutcome =
  | 'done'
  /** No internet: the answer is safe on the phone (1.17). */
  | 'offline'
  /** Something else went wrong; nothing is lost. */
  | 'error'
  | 'signed-out'
  /** Signed in, but there's no family here or on the account. */
  | 'no-family'
  /** This phone has its own family and the account has a different one. Nothing merged. */
  | 'other-family'
  | 'no-consent';

type FamilyState = {
  mode: Mode;
  /** Opens the sample family, in memory only. */
  enterDemo(): Promise<void>;
  /** Drops the sample family and loads this phone's own family again. */
  leaveDemo(): Promise<void>;
  loading: boolean;
  family: Family | null;
  children: Child[];
  answers: Answer[];
  addChild(input: NewChild): Promise<Child>;
  /** Today's question for a child, after any swaps. Fixed for the day once answered. */
  todaysQuestion(child: Child): PickedQuestion;
  /** Swap today's question (story 2.2 AC3). */
  swap(child: Child): void;
  /** Go back to the question before the last swap. */
  undoSwap(child: Child): void;
  /** How many swaps are on screen right now (0 = the day's first question). */
  swapCount(child: Child): number;
  toggleFavourite(answerId: string): Promise<void>;
  /** Edit words (T.1): saves the parent's words on the phone; back-up sends them on. Audio never changes. */
  saveWords(answerId: string, words: string): Promise<void>;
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
  /** 🔒 Records on this phone that the parent ticked the consent box (before sign-in). */
  recordConsent(): Promise<void>;
  /** 🔒 After sign-in: links this phone to the account's family, then backs up and brings down answers. */
  backUp(): Promise<BackupOutcome>;
  /** Answers that are only on this phone (always 0 in the demo). */
  waitingCount: number;
  /** Saves the daily nudge on this phone (1.4, S.2); back-up sends it on. Does nothing in the demo. */
  saveNudge(nudge: NudgeSettings): Promise<void>;
  /**
   * 🔒 Sends this nudge (and this browser's push address) to the server now, then
   * reads them back. 'saved' only when the server confirms both.
   */
  sendNudge(nudge: NudgeSettings): Promise<{ result: NudgeSendResult; detail?: string }>;
};

/** How sending the nudge to the server ended, for S.2 Nudge time to show. */
export type NudgeSendResult = 'saved' | 'not-backed-up' | 'offline' | 'error' | 'demo';

const FamilyContext = createContext<FamilyState | null>(null);

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Today's swaps per child: the questions shown, in order (first is the day's pick). */
type Swaps = Record<string, { dateKey: string; ids: string[] }>;

export function FamilyProvider({ children: content }: { children: ReactNode }) {
  // The demo's own store exists only while the demo is open.
  const [demoStore, setDemoStore] = useState<LocalStore | null>(null);
  const mode: Mode = demoStore ? 'demo' : 'family';
  const store: LocalStore = demoStore ?? localStore;
  const [swaps, setSwaps] = useState<Swaps>({});
  const [loading, setLoading] = useState(true);
  const [family, setFamily] = useState<Family | null>(null);
  const [kids, setKids] = useState<Child[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [session, setSession] = useState<RecordingSession | null>(null);
  const [pendingTake, setPendingTake] = useState<Take | null>(null);
  const { user, displayName } = useAccount();
  const syncing = useRef<Promise<BackupOutcome> | null>(null);

  /** Re-reads the phone's family (after a back-up brings answers down). */
  const reload = useCallback(async () => {
    const [f, c, a] = await Promise.all([store.getFamily(), store.listChildren(), store.listAnswers()]);
    setFamily(f);
    setKids(c);
    setAnswers(a);
  }, [store]);

  // Load whichever family the mode points at. Runs on open, and on entering or leaving the demo.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [f, c, a] = await Promise.all([store.getFamily(), store.listChildren(), store.listAnswers()]);
        if (!alive) return;
        setFamily(f);
        setKids(c);
        setAnswers(a);
      } catch {
        // Storage unavailable (e.g. a private window that blocks it): start empty.
        if (!alive) return;
        setFamily(null);
        setKids([]);
        setAnswers([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [store]);

  /** Clear everything tied to the family on screen before switching to the other one. */
  const resetForSwitch = useCallback(() => {
    recorder.cancel();
    setLoading(true);
    setSwaps({});
    setSession(null);
    setPendingTake(null);
  }, []);

  const enterDemo = useCallback(async () => {
    resetForSwitch();
    setDemoStore(createMemoryStore(sampleFamily(now())));
  }, [resetForSwitch]);

  const leaveDemo = useCallback(async () => {
    resetForSwitch();
    setDemoStore(null);
  }, [resetForSwitch]);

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
        await store.saveFamily(f);
        setFamily(f);
        void store.requestPersistence();
      }
      const child: Child = { id: newId(), name: input.name.trim(), birthday: input.birthday, pal: input.pal, order: kids.length };
      await store.saveChild(child);
      setKids((prev) => [...prev, child]);
      return child;
    },
    [store, family, kids.length],
  );

  const answerToday = useCallback(
    (child: Child) => {
      const today = dateKey(now());
      return answers.find((a) => a.childId === child.id && a.dateKey === today);
    },
    [answers],
  );

  const pickInput = useCallback(
    (child: Child): PickInput => {
      const today = dateKey(now());
      return {
        childId: child.id,
        childName: child.name,
        birthday: child.birthday,
        // Only earlier days count, so today's pick doesn't change once it's answered.
        answeredIds: answers.filter((a) => a.childId === child.id && a.dateKey !== today).map((a) => a.questionId),
        childCount: kids.length,
        on: now(),
      };
    },
    [answers, kids.length],
  );

  /** Question ids shown today for this child, in order. Starts with the day's pick. */
  const shownToday = useCallback(
    (child: Child): string[] => {
      const entry = swaps[child.id];
      if (entry && entry.dateKey === dateKey(now())) return entry.ids;
      return [pickTodaysQuestion(pickInput(child)).id];
    },
    [swaps, pickInput],
  );

  const todaysQuestion = useCallback(
    (child: Child) => {
      const input = pickInput(child);
      const first = pickTodaysQuestion(input);
      const ids = shownToday(child);
      const current = QUESTIONS_BY_ID[ids[ids.length - 1]];
      if (!current || current.id === first.id) return first;
      return { ...current, askText: fillName(current.text, child.name), askTip: fillName(current.tip, child.name), ageYears: first.ageYears };
    },
    [pickInput, shownToday],
  );

  const swap = useCallback(
    (child: Child) => {
      const ids = shownToday(child);
      const next = swapQuestion(pickInput(child), ids);
      setSwaps((prev) => ({ ...prev, [child.id]: { dateKey: dateKey(now()), ids: [...ids, next.id] } }));
    },
    [shownToday, pickInput],
  );

  const undoSwap = useCallback(
    (child: Child) => {
      const ids = shownToday(child);
      if (ids.length < 2) return;
      setSwaps((prev) => ({ ...prev, [child.id]: { dateKey: dateKey(now()), ids: ids.slice(0, -1) } }));
    },
    [shownToday],
  );

  const swapCount = useCallback((child: Child) => shownToday(child).length - 1, [shownToday]);

  const toggleFavourite = useCallback(
    async (answerId: string) => {
      const found = answers.find((a) => a.id === answerId);
      if (!found) return;
      const updated = { ...found, favourite: !found.favourite };
      await store.saveAnswer(updated);
      setAnswers((prev) => prev.map((a) => (a.id === answerId ? updated : a)));
    },
    [store, answers],
  );

  const saveWords = useCallback(
    async (answerId: string, words: string) => {
      const found = answers.find((a) => a.id === answerId);
      if (!found) return;
      const updated: Answer = { ...found, words: words.trim().slice(0, 2000), wordsStatus: 'edited' };
      await store.saveAnswer(updated);
      setAnswers((prev) => prev.map((a) => (a.id === answerId ? updated : a)));
    },
    [store, answers],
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
    await store.saveAnswer(answer);
    setAnswers((prev) => [...prev, answer]);
    setPendingTake(null);
    return answer;
  }, [store, session, pendingTake, kids]);

  const recordConsent = useCallback(async () => {
    if (mode !== 'family') return;
    const f = (await store.getFamily()) ?? { id: 'family' as const, createdAt: now().toISOString() };
    const updated: Family = { ...f, consent: { version: PRIVACY_NOTE_VERSION, at: now().toISOString() } };
    await store.saveFamily(updated);
    setFamily(updated);
  }, [mode, store]);

  const saveNudge = useCallback(
    async (nudge: NudgeSettings) => {
      if (mode !== 'family') return;
      const f = (await store.getFamily()) ?? { id: 'family' as const, createdAt: now().toISOString() };
      const updated: Family = { ...f, nudge, nudgeUnsent: true };
      await store.saveFamily(updated);
      setFamily(updated);
    },
    [mode, store],
  );

  /** Today's question per child as Today shows it (after swaps), for the nudge. */
  const onScreenToday = useCallback(
    () => Object.fromEntries(kids.map((k) => [k.id, { questionId: todaysQuestion(k).id, swapped: swapCount(k) > 0 }])),
    [kids, todaysQuestion, swapCount],
  );

  const backUp = useCallback(async (): Promise<BackupOutcome> => {
    // The demo never touches the server.
    if (mode !== 'family' || !supabase) return 'error';
    if (!user) return 'signed-out';
    // One back-up at a time: a second call waits for the first.
    if (syncing.current) return syncing.current;
    const db = supabase;
    const run = (async (): Promise<BackupOutcome> => {
      try {
        const backend = supabaseBackend(db);
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
        const linked = await connectFamily(localStore, backend, { displayName, timeZone });
        if (linked.kind !== 'connected') return linked.kind;
        await syncFamily(localStore, backend, linked, () => now().toISOString());
        // 🔒 The nudge's details. A failure here never fails the back-up: the answers are safe.
        try {
          const [c, a] = await Promise.all([localStore.listChildren(), localStore.listAnswers()]);
          await syncNudge(localStore, supabaseNudgeBackend(db), linked, {
            address: await notifications.address(),
            week: weekOfQuestions(c, a, now(), onScreenToday()),
            userAgent: typeof navigator !== 'undefined' ? (navigator.userAgent ?? '') : '',
          });
        } catch {
          // Tried again on the next back-up.
        }
        return 'done';
      } catch (err) {
        return isOffline(err) ? 'offline' : 'error';
      } finally {
        await reload().catch(() => undefined);
      }
    })();
    syncing.current = run;
    try {
      return await run;
    } finally {
      syncing.current = null;
    }
  }, [mode, user, displayName, reload, onScreenToday]);

  const sendNudge = useCallback(
    async (nudge: NudgeSettings): Promise<{ result: NudgeSendResult; detail?: string }> => {
      if (mode !== 'family') return { result: 'demo' };
      if (!supabase) return { result: 'error', detail: 'no server' };
      const local = await localStore.getFamily();
      if (!user || !local?.serverFamilyId) return { result: 'not-backed-up' };
      try {
        const db = supabase;
        // Straight to the server, not through a back-up that may already be running.
        const membership = await supabaseBackend(db).myMembership();
        if (!membership || membership.familyId !== local.serverFamilyId) return { result: 'not-backed-up' };
        const nb = supabaseNudgeBackend(db);
        await nb.setNudge(membership.familyId, nudge);
        const address = nudge.time ? await notifications.address() : null;
        if (address) await nb.savePushAddress(membership.memberId, address, typeof navigator !== 'undefined' ? (navigator.userAgent ?? '') : '');
        const [c, a] = await Promise.all([localStore.listChildren(), localStore.listAnswers()]);
        await nb.saveWeek(weekOfQuestions(c, a, now(), onScreenToday())).catch(() => undefined);

        // Read it back: only the server's word counts.
        const server = await nb.getNudge(membership.familyId);
        if (server.time !== nudge.time) return { result: 'error', detail: `the account still has ${server.time ?? 'no nudge'}` };
        if (address && !(await nb.hasPushAddress(address.endpoint))) return { result: 'error', detail: 'this phone isn’t signed up for alerts on the account' };

        const latest = (await localStore.getFamily()) ?? local;
        const updated: Family = { ...latest, nudge, nudgeUnsent: false, pushEndpoint: address?.endpoint ?? latest.pushEndpoint };
        await localStore.saveFamily(updated);
        setFamily(updated);
        return { result: 'saved' };
      } catch (err) {
        if (isOffline(err)) return { result: 'offline' };
        const msg = err instanceof Error ? err.message : String(err);
        return { result: 'error', detail: msg.slice(0, 120) };
      }
    },
    [mode, user, onScreenToday],
  );


  // Quietly keep the back-up current: when the app opens signed in (to bring down
  // answers and words from the other phone), and after each change on this one.
  // Failures are fine here: the answer is on the phone, and Today shows a gentle reminder.
  const answersKey = answers
    .map((a) => `${a.id}:${a.favourite ? 1 : 0}:${a.backedUpAt ? 1 : 0}:${a.wordsStatus ?? '-'}:${a.words === undefined ? 0 : a.words.length}`)
    .join(',');
  const swapsKey = Object.entries(swaps)
    .map(([id, s]) => `${id}:${s.dateKey}:${s.ids.join('.')}`)
    .join(',');
  const nudgeKey = family?.nudgeUnsent ? `${family.nudge?.time}:${family.nudge?.moments.join('.')}` : '';
  const syncedOnOpen = useRef(false);
  const lastSwapsKey = useRef('');
  useEffect(() => {
    if (loading || mode !== 'family' || !user || !family?.serverFamilyId) return;
    const firstTime = !syncedOnOpen.current;
    syncedOnOpen.current = true;
    const needs = answers.some((a) => !a.backedUpAt || a.backedUpFavourite !== a.favourite || hasUnsentEdit(a) || waitingForWords(a));
    // A swap or a nudge change also goes up, so tonight's nudge names the right question at the right time.
    const nudgeChanged = swapsKey !== lastSwapsKey.current || nudgeKey !== '';
    lastSwapsKey.current = swapsKey;
    if (!firstTime && !needs && !nudgeChanged) return;
    void backUp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, mode, user, family?.serverFamilyId, answersKey, swapsKey, nudgeKey]);

  const waitingCount = mode === 'family' ? notBackedUp(answers).length : 0;

  const value = useMemo<FamilyState>(
    () => ({
      mode,
      enterDemo,
      leaveDemo,
      loading,
      family,
      children: kids,
      answers,
      addChild,
      todaysQuestion,
      swap,
      undoSwap,
      swapCount,
      toggleFavourite,
      saveWords,
      answerToday,
      session,
      pendingTake,
      startRecording,
      stopRecording,
      cancelRecording,
      keepTake,
      recordConsent,
      backUp,
      waitingCount,
      saveNudge,
      sendNudge,
    }),
    [mode, enterDemo, leaveDemo, loading, family, kids, answers, addChild, todaysQuestion, swap, undoSwap, swapCount, toggleFavourite, saveWords, answerToday, session, pendingTake, startRecording, stopRecording, cancelRecording, keepTake, recordConsent, backUp, waitingCount, saveNudge, sendNudge],
  );

  return <FamilyContext.Provider value={value}>{content}</FamilyContext.Provider>;
}

export function useFamily(): FamilyState {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error('useFamily must be used inside FamilyProvider');
  return ctx;
}
