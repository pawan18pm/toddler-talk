import { now } from '@/lib/now';
import { ageInYears } from '@/questions/pick';
import type { Answer, Child, Family, LocalStore } from '@/storage/types';

import type { Backend, TranscriptResult } from './backend';

/**
 * 🔒 Back-up: copies the phone's family to the server, and brings it back on a
 * new phone. Logic only, no screens.
 *
 * The rules that never bend:
 * - The phone is saved first. An answer counts as backed up only after the
 *   server has confirmed every part of it (audio, recording, answer, child tag).
 * - The phone copy is never deleted here: it stays for playing offline.
 * - Phone and server use the same ids, so running this twice never makes a
 *   duplicate. A failure part-way just means the next run picks up again.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EXT: Record<string, string> = { 'audio/mp4': 'm4a', 'audio/webm': 'webm' };

export type ConnectResult =
  /** The phone and the account now point at the same family. */
  | { kind: 'connected'; familyId: string; memberId: string }
  /** Signed in, but there's no family on this phone or on the account yet. */
  | { kind: 'no-family' }
  /** This phone has its own family, and the account already has a different one. Nothing is merged. */
  | { kind: 'other-family' }
  /** The phone's family has no recorded consent, so no server family is made. */
  | { kind: 'no-consent' };

/** Most times one phone asks for an answer's words before giving up. */
export const MAX_TRANSCRIBE_TRIES = 3;
/** Most answers sent for words in one back-up run (Groq's free tier allows 20 a minute). */
const WORDS_PER_RUN = 5;

/** The parent edited the words, and the server hasn't confirmed the latest edit yet. */
export function hasUnsentEdit(a: Answer): boolean {
  return !!a.backedUpAt && a.wordsStatus === 'edited' && a.backedUpWords !== a.words;
}

/** Backed up, but its words haven't arrived on this phone (and it's still worth asking). */
export function waitingForWords(a: Answer): boolean {
  return !!a.backedUpAt && a.words === undefined && (a.transcribeTries ?? 0) < MAX_TRANSCRIBE_TRIES;
}

/** Can this answer go to the server? (Demo clips and unusual ids or formats stay on the phone.) */
export function canBackUp(a: Answer, childIds: Set<string>): boolean {
  return !!a.audio && a.audio.byteLength > 0 && UUID.test(a.id) && !!EXT[a.mimeType] && childIds.has(a.childId);
}

/** Answers that are only on this phone. */
export function notBackedUp(answers: Answer[]): Answer[] {
  return answers.filter((a) => !a.backedUpAt && !!a.audio);
}

/** Whole months old on a day, for the server's age tag. */
export function ageInMonths(birthday: string, dateKey: string): number {
  const [by, bm, bd] = birthday.split('-').map(Number);
  const [y, m, d] = dateKey.split('-').map(Number);
  let months = (y - by) * 12 + (m - bm);
  if (d < bd) months -= 1;
  return Math.min(96, Math.max(0, months));
}

/**
 * After sign-in: find or make the account's family, and remember it on the phone.
 * Makes a family only when the phone has one with the parent's consent.
 */
export async function connectFamily(
  local: LocalStore,
  backend: Backend,
  opts: { displayName: string; timeZone: string },
): Promise<ConnectResult> {
  const family = await local.getFamily();
  let membership = await backend.myMembership();

  if (membership) {
    if (family?.serverFamilyId && family.serverFamilyId !== membership.familyId) return { kind: 'other-family' };
    if (family && !family.serverFamilyId && (await local.listChildren()).length > 0) return { kind: 'other-family' };
    const linked: Family = { ...(family ?? { id: 'family', createdAt: membership.familyCreatedAt }), serverFamilyId: membership.familyId };
    await local.saveFamily(linked);
    await logConsentIfNeeded(local, backend, linked, membership.memberId);
    return { kind: 'connected', familyId: membership.familyId, memberId: membership.memberId };
  }

  if (!family) return { kind: 'no-family' };
  if (!family.consent) return { kind: 'no-consent' };

  await backend.createFamily(opts.displayName, opts.timeZone);
  membership = await backend.myMembership();
  if (!membership) throw new Error('Family was not created');
  const linked: Family = { ...family, serverFamilyId: membership.familyId };
  await local.saveFamily(linked);
  await logConsentIfNeeded(local, backend, linked, membership.memberId);
  return { kind: 'connected', familyId: membership.familyId, memberId: membership.memberId };
}

/** Keeps a record on the server of when the parent agreed, and to which version of the note. Once. */
async function logConsentIfNeeded(local: LocalStore, backend: Backend, family: Family, memberId: string) {
  if (!family.serverFamilyId || !family.consent || family.consent.loggedAt) return;
  await backend.logEvent(family.serverFamilyId, memberId, 'consent_given', {
    version: family.consent.version,
    at: family.consent.at,
  });
  await local.saveFamily({ ...family, consent: { ...family.consent, loggedAt: now().toISOString() } });
}

export type SyncResult = { uploaded: number; downloaded: number; waiting: number };

/** Sends what's only on the phone, then brings down what's only on the server. */
export async function syncFamily(
  local: LocalStore,
  backend: Backend,
  ids: { familyId: string; memberId: string },
  stamp: () => string,
): Promise<SyncResult> {
  const { familyId, memberId } = ids;
  const children = await local.listChildren();
  const childIds = new Set(children.filter((c) => UUID.test(c.id)).map((c) => c.id));

  // 1. Children first: answers point at them.
  for (const c of children) {
    if (childIds.has(c.id)) await backend.upsertChild(familyId, { id: c.id, name: c.name, birthday: c.birthday, pal: c.pal });
  }

  // 2. Answers only on the phone. Each one is marked only after every step succeeds.
  let uploaded = 0;
  const answers = await local.listAnswers();
  for (const a of answers) {
    if (a.backedUpAt || !canBackUp(a, childIds) || !a.audio) continue;
    const child = children.find((c) => c.id === a.childId) as Child;
    const storagePath = `families/${familyId}/${a.id}.${EXT[a.mimeType]}`;
    await backend.uploadAudio(storagePath, a.audio, a.mimeType);
    await backend.upsertRecording({
      id: a.id,
      familyId,
      storagePath,
      mimeType: a.mimeType,
      durationMs: Math.min(125_000, Math.max(0, Math.round(a.durationMs))),
      sizeBytes: a.audio.byteLength,
      recordedBy: memberId,
      recordedAt: a.recordedAt,
    });
    await backend.upsertAnswer({
      id: a.id,
      familyId,
      questionId: a.questionId,
      questionText: a.questionText,
      askedOn: a.dateKey,
      favourite: a.favourite,
    });
    await backend.upsertAnswerChild(a.id, a.childId, ageInMonths(child.birthday, a.dateKey));
    await local.saveAnswer({ ...a, backedUpAt: stamp(), backedUpFavourite: a.favourite });
    uploaded += 1;
  }

  // 3. Hearts and edited words changed after back-up.
  for (const a of await local.listAnswers()) {
    if (a.backedUpAt && a.backedUpFavourite !== a.favourite) {
      await backend.setFavourite(a.id, a.favourite);
      await local.saveAnswer({ ...a, backedUpFavourite: a.favourite });
    }
  }
  for (const a of await local.listAnswers()) {
    if (hasUnsentEdit(a)) {
      await backend.saveWords(a.id, a.words ?? '');
      await local.saveAnswer({ ...a, backedUpWords: a.words ?? '' });
    }
  }

  // 4. What's on the server but not on this phone (a new phone, or another parent's phone),
  //    and words written out (or edited) since this phone last looked.
  let downloaded = 0;
  const serverChildren = await backend.listChildren(familyId);
  const knownChildren = new Set((await local.listChildren()).map((c) => c.id));
  let order = knownChildren.size;
  for (const c of serverChildren) {
    if (knownChildren.has(c.id)) continue;
    await local.saveChild({ id: c.id, name: c.name, birthday: c.birthday, pal: c.pal, order: order++ });
  }
  const birthdays = new Map([...(await local.listChildren())].map((c) => [c.id, c.birthday]));
  const localAnswers = new Map((await local.listAnswers()).map((a) => [a.id, a]));
  const serverAnswers = await backend.listAnswers(familyId);
  for (const s of serverAnswers) {
    const mine = localAnswers.get(s.id);
    if (mine) {
      if (!mine.backedUpAt || hasUnsentEdit(mine)) continue;
      if (s.transcript !== null && (mine.words !== s.transcript || mine.wordsStatus !== s.transcriptStatus)) {
        await local.saveAnswer({ ...mine, words: s.transcript, wordsStatus: s.transcriptStatus, backedUpWords: s.transcript });
      }
      continue;
    }
    if (!s.childId) continue;
    const audio = await backend.downloadAudio(s.storagePath);
    const birthday = birthdays.get(s.childId);
    const [y, m, d] = s.askedOn.split('-').map(Number);
    await local.saveAnswer({
      id: s.id,
      childId: s.childId,
      questionId: s.questionId,
      questionText: s.questionText,
      dateKey: s.askedOn,
      recordedAt: s.recordedAt,
      ageYears: birthday ? ageInYears(birthday, new Date(y, m - 1, d)) : 0,
      durationMs: s.durationMs,
      mimeType: s.mimeType,
      audio,
      favourite: s.favourite,
      ...(s.transcript !== null ? { words: s.transcript, backedUpWords: s.transcript } : {}),
      wordsStatus: s.transcriptStatus,
      backedUpAt: stamp(),
      backedUpFavourite: s.favourite,
    });
    downloaded += 1;
  }

  // 5. 🔒 Words still waiting on the server: ask for them (audio goes to Groq).
  //    A few per run, to stay inside Groq's free limits. A failure never undoes the back-up.
  const stillWaiting = serverAnswers.filter((s) => s.transcriptStatus === 'pending' || s.transcriptStatus === 'failed');
  let asked = 0;
  for (const s of stillWaiting) {
    if (asked >= WORDS_PER_RUN) break;
    const mine = (await local.listAnswers()).find((a) => a.id === s.id);
    if (!mine || !waitingForWords(mine)) continue;
    asked += 1;
    let result: TranscriptResult | null = null;
    try {
      result = await backend.requestTranscript(s.id);
    } catch {
      result = null;
    }
    if (result?.status === 'done' && result.words !== undefined) {
      await local.saveAnswer({ ...mine, words: result.words, wordsStatus: 'done', backedUpWords: result.words });
    } else if (result?.status !== 'skipped') {
      await local.saveAnswer({ ...mine, wordsStatus: 'failed', transcribeTries: (mine.transcribeTries ?? 0) + 1 });
    }
  }

  const waiting = notBackedUp(await local.listAnswers()).length;
  return { uploaded, downloaded, waiting };
}

/** Sorts failures into "no internet" and everything else, for the 1.17 screen. */
export function isOffline(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /failed to fetch|networkerror|load failed|network request failed|fetch failed/i.test(msg);
}
