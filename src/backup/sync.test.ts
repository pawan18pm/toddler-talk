import { describe, expect, it } from '@jest/globals';

import type { Answer, Child, Family, LocalStore } from '@/storage/types';

import type { Backend, Membership, ServerAnswer, ServerChild } from './backend';
import { ageInMonths, connectFamily, isOffline, notBackedUp, syncFamily } from './sync';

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

function server(opts: { membership?: Membership | null; failOn?: string } = {}) {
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
      answers.set(a.id, { ...a, childId: null, ...rec });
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
    expect(s.calls).toEqual(['upsertChild', 'uploadAudio', 'upsertRecording', 'upsertAnswer', 'upsertAnswerChild']);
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
