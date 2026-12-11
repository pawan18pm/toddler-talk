import { describe, expect, it } from '@jest/globals';

import type { Answer, Child, Family, LocalStore } from '@/storage/types';

import type { Backend, Membership, ServerAnswer, ServerChild } from './backend';
import { ageInMonths, connectFamily, isOffline, MAX_TRANSCRIBE_TRIES, notBackedUp, syncFamily } from './sync';

// ---------------------------------------------------------------------------
// Fakes: a phone store and a server that remember what they were given.
// ---------------------------------------------------------------------------
function phone(seed: { family?: Family | null; children?: Child[]; answers?: Answer[] } = {}): LocalStore {
  let family = seed.family ?? null;
  const children = new Map((seed.children ?? []).map((c) => [c.id, c]));
  const answers = new Map((seed.answers ?? []).map((a) => [a.id, a]));
  return {
    getFamily: async () => family,
    saveFamily: async (f) => void (family = { ...f }),
    listChildren: async () => [...children.values()].sort((a, b) => a.order - b.order),
    saveChild: async (c) => void children.set(c.id, { ...c }),
    listAnswers: async () => [...answers.values()].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt)),
    saveAnswer: async (a) => void answers.set(a.id, { ...a }),
    requestPersistence: async () => true,
  };
}

function server(opts: { membership?: Membership | null; failOn?: string; transcribe?: 'ok' | 'fail' | 'offline' } = {}) {
  let membership = opts.membership ?? null;
  const calls: string[] = [];
  const children = new Map<string, ServerChild>();
  const answers = new Map<string, ServerAnswer & { familyId: string }>();
  const files = new Map<string, ArrayBuffer>();
  const recordings = new Map<string, { storagePath: string; mimeType: string; durationMs: number; recordedAt: string }>();
  const tags = new Map<string, string>();
  const events: { name: string; props: Record<string, string> }[] = [];
  const step = (name: string) => {
    calls.push(name);
    if (opts.failOn === name) throw new Error('Failed to fetch');
  };
  const backend: Backend = {
    myMembership: async () => membership,
    createFamily: async () => {
      step('createFamily');
      membership = { memberId: 'm1', familyId: 'f-server', familyCreatedAt: '2026-12-01T00:00:00Z' };
      return 'f-server';
    },
    logEvent: async (_f, _m, name, props) => {
      step('logEvent');
      events.push({ name, props });
    },
    upsertChild: async (_f, c) => {
      step('upsertChild');
      children.set(c.id, { ...c, createdAt: '2026-12-01T00:00:00Z' });
    },
    uploadAudio: async (path, audio) => {
      step('uploadAudio');
      files.set(path, audio);
    },
    upsertRecording: async (r) => {
      step('upsertRecording');
      recordings.set(r.id, r);
    },
    upsertAnswer: async (a) => {
      step('upsertAnswer');
      const rec = recordings.get(a.id)!;
      const before = answers.get(a.id);
      answers.set(a.id, {
        ...a,
        childId: before?.childId ?? null,
        ...rec,
        transcript: before?.transcript ?? null,
        transcriptStatus: before?.transcriptStatus ?? 'pending',
      });
    },
    upsertAnswerChild: async (answerId, childId) => {
      step('upsertAnswerChild');
      tags.set(answerId, childId);
      const a = answers.get(answerId);
      if (a) a.childId = childId;
    },
    setFavourite: async (id, fav) => {
      step('setFavourite');
      answers.get(id)!.favourite = fav;
    },
    requestTranscript: async (id) => {
      step('requestTranscript');
      const a = answers.get(id)!;
      if (opts.transcribe === 'offline') throw new Error('Failed to fetch');
      if (a.transcriptStatus !== 'pending' && a.transcriptStatus !== 'failed') return { status: 'skipped' };
      if (opts.transcribe === 'fail') {
        a.transcriptStatus = 'failed';
        return { status: 'failed' };
      }
      a.transcript = 'Pink. Because pink is cuddly.';
      a.transcriptStatus = 'done';
      return { status: 'done', words: a.transcript };
    },
    saveWords: async (id, words) => {
      step('saveWords');
      const a = answers.get(id)!;
      a.transcript = words;
      a.transcriptStatus = 'edited';
    },
    listChildren: async () => [...children.values()],
    listAnswers: async () => [...answers.values()],
    downloadAudio: async (path) => files.get(path)!,
  };
  return { backend, calls, children, answers, files, events, tags };
}

const CHILD: Child = { id: '11111111-1111-4111-8111-111111111111', name: 'Maya', birthday: '2023-03-14', pal: 'tri', order: 0 };
const ANSWER: Answer = {
  id: '22222222-2222-4222-8222-222222222222',
  childId: CHILD.id,
  questionId: 'Q23',
  questionText: 'What’s inside a cloud, Maya?',
  dateKey: '2026-12-07',
  recordedAt: '2026-12-07T10:00:00.000Z',
  ageYears: 3,
  durationMs: 9000,
  mimeType: 'audio/webm',
  audio: new Uint8Array([1, 2, 3]).buffer,
  favourite: false,
};
const FAMILY: Family = { id: 'family', createdAt: '2026-12-07T09:00:00Z', consent: { version: '2026-12-10', at: '2026-12-10T09:00:00Z' } };
const stamp = () => '2026-12-10T12:00:00.000Z';

// ---------------------------------------------------------------------------

describe('connectFamily', () => {
  it('makes a family, records consent once, and remembers the server id', async () => {
    const local = phone({ family: FAMILY, children: [CHILD] });
    const s = server();
    const r = await connectFamily(local, s.backend, { displayName: 'Sam', timeZone: 'Asia/Kolkata' });
    expect(r).toEqual({ kind: 'connected', familyId: 'f-server', memberId: 'm1' });
    expect((await local.getFamily())?.serverFamilyId).toBe('f-server');
    expect(s.events).toEqual([{ name: 'consent_given', props: { version: '2026-12-10', at: '2026-12-10T09:00:00Z' } }]);

    await connectFamily(local, s.backend, { displayName: 'Sam', timeZone: 'Asia/Kolkata' });
    expect(s.events).toHaveLength(1);
  });

  it('never makes a family without consent', async () => {
    const local = phone({ family: { id: 'family', createdAt: FAMILY.createdAt }, children: [CHILD] });
    const s = server();
    expect((await connectFamily(local, s.backend, { displayName: 'Sam', timeZone: 'Asia/Kolkata' })).kind).toBe('no-consent');
    expect(s.calls).not.toContain('createFamily');
  });

  it('says so when there is no family anywhere', async () => {
    const r = await connectFamily(phone(), server().backend, { displayName: 'Sam', timeZone: 'Asia/Kolkata' });
    expect(r.kind).toBe('no-family');
  });

  it('links a new phone to the account’s family', async () => {
    const local = phone();
    const s = server({ membership: { memberId: 'm1', familyId: 'f-server', familyCreatedAt: '2026-12-01T00:00:00Z' } });
    const r = await connectFamily(local, s.backend, { displayName: 'Sam', timeZone: 'Asia/Kolkata' });
    expect(r.kind).toBe('connected');
    expect(await local.getFamily()).toEqual({ id: 'family', createdAt: '2026-12-01T00:00:00Z', serverFamilyId: 'f-server' });
  });

  it('never mixes this phone’s own family into a different account family', async () => {
    const local = phone({ family: FAMILY, children: [CHILD] });
    const s = server({ membership: { memberId: 'm9', familyId: 'f-other', familyCreatedAt: '2026-11-01T00:00:00Z' } });
    expect((await connectFamily(local, s.backend, { displayName: 'Sam', timeZone: 'Asia/Kolkata' })).kind).toBe('other-family');
    expect((await local.getFamily())?.serverFamilyId).toBeUndefined();
  });
});

describe('syncFamily', () => {
  const ids = { familyId: 'f-server', memberId: 'm1' };

  it('uploads in order and marks the answer only at the end', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    const s = server();
    const r = await syncFamily(local, s.backend, ids, stamp);
    expect(r).toEqual({ uploaded: 1, downloaded: 0, waiting: 0 });
    expect(s.calls).toEqual(['upsertChild', 'uploadAudio', 'upsertRecording', 'upsertAnswer', 'upsertAnswerChild', 'requestTranscript']);
    expect(s.files.has(`families/f-server/${ANSWER.id}.webm`)).toBe(true);
    const saved = (await local.listAnswers())[0];
    expect(saved.backedUpAt).toBe(stamp());
    expect(saved.audio).toBeDefined(); // the phone copy is kept
  });

  it('leaves an answer unmarked when a step fails, and a retry makes no duplicate', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    const failing = server({ failOn: 'upsertAnswer' });
    await expect(syncFamily(local, failing.backend, ids, stamp)).rejects.toThrow();
    expect(notBackedUp(await local.listAnswers())).toHaveLength(1);

    const s = server();
    await syncFamily(local, s.backend, ids, stamp);
    await syncFamily(local, s.backend, ids, stamp);
    expect(s.answers.size).toBe(1);
    expect(s.calls.filter((c) => c === 'uploadAudio')).toHaveLength(1);
  });

  it('sends a favourite changed after back-up', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    const s = server();
    await syncFamily(local, s.backend, ids, stamp);
    await local.saveAnswer({ ...(await local.listAnswers())[0], favourite: true });
    await syncFamily(local, s.backend, ids, stamp);
    expect(s.answers.get(ANSWER.id)?.favourite).toBe(true);
  });

  it('brings everything down to a new phone, ready to play offline', async () => {
    const phoneA = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    const s = server();
    await syncFamily(phoneA, s.backend, ids, stamp);

    const phoneB = phone({ family: { id: 'family', createdAt: FAMILY.createdAt, serverFamilyId: 'f-server' } });
    const r = await syncFamily(phoneB, s.backend, ids, stamp);
    expect(r.downloaded).toBe(1);
    expect((await phoneB.listChildren()).map((c) => c.name)).toEqual(['Maya']);
    const got = (await phoneB.listAnswers())[0];
    expect(got.childId).toBe(CHILD.id);
    expect(got.ageYears).toBe(3);
    expect(new Uint8Array(got.audio!)).toEqual(new Uint8Array([1, 2, 3]));
    expect(got.backedUpAt).toBeDefined();
  });

  it('keeps demo clips and odd formats on the phone', async () => {
    const demo: Answer = { ...ANSWER, id: '33333333-3333-4333-8333-333333333333', audio: undefined, audioUri: '/demo/1.m4a' };
    const ogg: Answer = { ...ANSWER, id: '44444444-4444-4444-8444-444444444444', mimeType: 'audio/ogg' };
    const local = phone({ family: FAMILY, children: [CHILD], answers: [demo, ogg] });
    const s = server();
    const r = await syncFamily(local, s.backend, ids, stamp);
    expect(r.uploaded).toBe(0);
    expect(s.calls).not.toContain('uploadAudio');
  });
});

describe('words (transcription and Edit words)', () => {
  const ids = { familyId: 'f-server', memberId: 'm1' };
  const words = async (local: LocalStore) => (await local.listAnswers())[0];

  it('asks for the words right after back-up and keeps them on the phone', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    await syncFamily(local, server().backend, ids, stamp);
    const a = await words(local);
    expect(a.words).toBe('Pink. Because pink is cuddly.');
    expect(a.wordsStatus).toBe('done');
  });

  it('never asks for words of an answer that is only on the phone', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    const s = server({ failOn: 'upsertAnswer' });
    await expect(syncFamily(local, s.backend, ids, stamp)).rejects.toThrow();
    expect(s.calls).not.toContain('requestTranscript');
  });

  it('a transcription failure never undoes the back-up, and retries stop after 3', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    const s = server({ transcribe: 'fail' });
    for (let i = 0; i < MAX_TRANSCRIBE_TRIES + 2; i++) await syncFamily(local, s.backend, ids, stamp);
    const a = await words(local);
    expect(a.backedUpAt).toBe(stamp());
    expect(a.words).toBeUndefined();
    expect(a.wordsStatus).toBe('failed');
    expect(s.calls.filter((c) => c === 'requestTranscript')).toHaveLength(MAX_TRANSCRIBE_TRIES);
  });

  it('no internet for transcription counts as a try, and the answer stays backed up', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    await syncFamily(local, server({ transcribe: 'offline' }).backend, ids, stamp);
    const a = await words(local);
    expect(a.backedUpAt).toBe(stamp());
    expect(a.transcribeTries).toBe(1);
  });

  it('sends an edit up, and the server’s words never overwrite it', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    const s = server();
    await syncFamily(local, s.backend, ids, stamp);
    await local.saveAnswer({ ...(await words(local)), words: 'Pink. Because pink is a cuddly colour.', wordsStatus: 'edited' });
    await syncFamily(local, s.backend, ids, stamp);
    expect(s.answers.get(ANSWER.id)).toMatchObject({ transcript: 'Pink. Because pink is a cuddly colour.', transcriptStatus: 'edited' });
    expect((await words(local)).words).toBe('Pink. Because pink is a cuddly colour.');
    expect(s.calls.filter((c) => c === 'saveWords')).toHaveLength(1);
  });

  it('an edit made before back-up goes up after the answer, and is never transcribed over', async () => {
    const local = phone({ family: FAMILY, children: [CHILD], answers: [{ ...ANSWER, words: 'Clouds have rain.', wordsStatus: 'edited' }] });
    const s = server();
    await syncFamily(local, s.backend, ids, stamp);
    expect(s.answers.get(ANSWER.id)).toMatchObject({ transcript: 'Clouds have rain.', transcriptStatus: 'edited' });
    expect(s.calls).not.toContain('requestTranscript');
  });

  it('brings words and edits from the other phone', async () => {
    const phoneA = phone({ family: FAMILY, children: [CHILD], answers: [ANSWER] });
    const s = server();
    await syncFamily(phoneA, s.backend, ids, stamp);
    const phoneB = phone({ family: { id: 'family', createdAt: FAMILY.createdAt, serverFamilyId: 'f-server' } });
    await syncFamily(phoneB, s.backend, ids, stamp);
    expect((await words(phoneB)).words).toBe('Pink. Because pink is cuddly.');

    await phoneA.saveAnswer({ ...(await words(phoneA)), words: 'Pink!', wordsStatus: 'edited' });
    await syncFamily(phoneA, s.backend, ids, stamp);
    await syncFamily(phoneB, s.backend, ids, stamp);
    expect(await words(phoneB)).toMatchObject({ words: 'Pink!', wordsStatus: 'edited' });
  });
});

describe('helpers', () => {
  it('counts whole months for the age tag', () => {
    expect(ageInMonths('2023-03-14', '2026-12-07')).toBe(44);
    expect(ageInMonths('2023-03-14', '2026-12-14')).toBe(45);
  });

  it('tells "no internet" apart from other failures', () => {
    expect(isOffline(new TypeError('Failed to fetch'))).toBe(true);
    expect(isOffline(new TypeError('Load failed'))).toBe(true);
    expect(isOffline(new Error('new row violates row-level security policy'))).toBe(false);
  });
});
