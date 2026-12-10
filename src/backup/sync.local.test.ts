/**
 * Back-up against a real local Supabase (Docker), with real sign-ins, access
 * rules and audio storage. Skipped in normal test runs. To run:
 *   npx supabase start
 *   SUPABASE_LOCAL_URL=http://127.0.0.1:54321 SUPABASE_LOCAL_PUBLISHABLE=... SUPABASE_LOCAL_SECRET=... \
 *     npx jest --config jest.local-supabase.config.js
 * (jest-expo's setup replaces fetch, so this runs under plain Node.)
 * The keys are the local stack's own (from `npx supabase status`), never the live project's.
 */
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Answer, Child, Family, LocalStore } from '@/storage/types';

import { supabaseBackend } from './supabaseBackend';
import { connectFamily, syncFamily } from './sync';

const url = process.env.SUPABASE_LOCAL_URL;
const publishable = process.env.SUPABASE_LOCAL_PUBLISHABLE;
const secret = process.env.SUPABASE_LOCAL_SECRET;
const run = url && publishable && secret && /^http:\/\/(127\.0\.0\.1|localhost)/.test(url) ? describe : describe.skip;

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

run('back-up on a real local Supabase', () => {
  // Made only when the test runs (describe.skip still reads this body).
  let admin: SupabaseClient;
  const stamp = () => '2026-12-10T12:00:00.000Z';
  const tag = Math.random().toString(36).slice(2, 8);
  const users: string[] = [];

  async function signedIn(email: string): Promise<SupabaseClient> {
    const c = createClient(url!, publishable!, { auth: { persistSession: false } });
    const { error } = await c.auth.signInWithPassword({ email, password: 'local-test-only-123' });
    if (error) throw error;
    return c;
  }

  beforeAll(async () => {
    admin = createClient(url!, secret!, { auth: { persistSession: false } });
    for (const who of ['a', 'b']) {
      const { data, error } = await admin.auth.admin.createUser({
        email: `${who}-${tag}@example.test`,
        password: 'local-test-only-123',
        email_confirm: true,
      });
      if (error) throw error;
      users.push(data.user.id);
    }
  });

  afterAll(async () => {
    for (const id of users) await admin.auth.admin.deleteUser(id).catch(() => undefined);
  });

  const child: Child = { id: crypto.randomUUID(), name: 'Maya', birthday: '2023-03-14', pal: 'tri', order: 0 };
  const answer: Answer = {
    id: crypto.randomUUID(),
    childId: child.id,
    questionId: 'Q23',
    questionText: 'What’s inside a cloud, Maya?',
    dateKey: '2026-12-07',
    recordedAt: '2026-12-07T10:00:00.000Z',
    ageYears: 3,
    durationMs: 9000,
    mimeType: 'audio/webm',
    audio: new Uint8Array([26, 69, 223, 163, 1, 2, 3, 4]).buffer,
    favourite: true,
  };
  const family: Family = { id: 'family', createdAt: '2026-12-07T09:00:00Z', consent: { version: '2026-12-10', at: '2026-12-10T09:00:00Z' } };

  it('phone A backs up, phone B (same account) gets it, a stranger sees nothing', async () => {
    // Phone A: first sign-in makes the family and uploads.
    const a = await signedIn(`a-${tag}@example.test`);
    const phoneA = phone({ family, children: [child], answers: [answer] });
    const linked = await connectFamily(phoneA, supabaseBackend(a), { displayName: 'Sam', timeZone: 'Asia/Kolkata' });
    expect(linked.kind).toBe('connected');
    if (linked.kind !== 'connected') return;
    const up = await syncFamily(phoneA, supabaseBackend(a), linked, stamp);
    expect(up).toEqual({ uploaded: 1, downloaded: 0, waiting: 0 });

    // Consent was recorded on the server.
    const { data: events } = await admin.from('events').select('name, props').eq('family_id', linked.familyId);
    expect(events).toEqual([{ name: 'consent_given', props: { version: '2026-12-10', at: '2026-12-10T09:00:00Z' } }]);

    // Running again changes nothing.
    expect(await syncFamily(phoneA, supabaseBackend(a), linked, stamp)).toEqual({ uploaded: 0, downloaded: 0, waiting: 0 });

    // Phone B: same account, empty phone.
    const a2 = await signedIn(`a-${tag}@example.test`);
    const phoneB = phone();
    const linkedB = await connectFamily(phoneB, supabaseBackend(a2), { displayName: 'Sam', timeZone: 'Asia/Kolkata' });
    expect(linkedB).toEqual(linked);
    if (linkedB.kind !== 'connected') return;
    const down = await syncFamily(phoneB, supabaseBackend(a2), linkedB, stamp);
    expect(down.downloaded).toBe(1);
    const got = (await phoneB.listAnswers())[0];
    expect(got.id).toBe(answer.id);
    expect(got.favourite).toBe(true);
    expect(new Uint8Array(got.audio!)).toEqual(new Uint8Array(answer.audio!));

    // A stranger with their own account sees none of it.
    const b = await signedIn(`b-${tag}@example.test`);
    const stranger = supabaseBackend(b);
    expect(await stranger.myMembership()).toBeNull();
    expect(await stranger.listAnswers(linked.familyId)).toEqual([]);
    expect(await stranger.listChildren(linked.familyId)).toEqual([]);
    await expect(stranger.downloadAudio(`families/${linked.familyId}/${answer.id}.webm`)).rejects.toThrow();
    await expect(stranger.uploadAudio(`families/${linked.familyId}/${crypto.randomUUID()}.webm`, answer.audio!, 'audio/webm')).rejects.toThrow();
  }, 60_000);
});
