import { describe, expect, it } from '@jest/globals';

import type { NudgeSettings } from '@/notifications/nudgeTime';
import type { DayQuestion } from '@/notifications/week';
import { weekOfQuestions } from '@/notifications/week';
import type { Answer, Child, Family, LocalStore } from '@/storage/types';

import { syncNudge, type NudgeBackend } from './nudgeSync';

function phone(family: Family | null): LocalStore & { family(): Family | null } {
  let f = family;
  return {
    family: () => f,
    getFamily: async () => f,
    saveFamily: async (x) => void (f = { ...x }),
    listChildren: async () => [],
    saveChild: async () => undefined,
    listAnswers: async () => [],
    saveAnswer: async () => undefined,
    requestPersistence: async () => true,
  };
}

function server(start: NudgeSettings = { time: null, moments: [] }) {
  let nudge = start;
  const calls: string[] = [];
  const addresses = new Map<string, string>();
  let week: DayQuestion[] = [];
  const backend: NudgeBackend = {
    getNudge: async () => nudge,
    setNudge: async (_f, n) => {
      calls.push('setNudge');
      nudge = n;
    },
    savePushAddress: async (memberId, a) => void addresses.set(a.endpoint, memberId),
    removePushAddress: async (endpoint) => void addresses.delete(endpoint),
    hasPushAddress: async (endpoint) => addresses.has(endpoint),
    saveWeek: async (rows) => void (week = rows),
  };
  return { backend, calls, addresses, nudge: () => nudge, week: () => week };
}

const ids = { familyId: 'f1', memberId: 'm1' };
const base: Family = { id: 'family', createdAt: '2026-12-01T00:00:00Z', serverFamilyId: 'f1' };
const address = { endpoint: 'https://push.example/a', p256dh: 'p', auth: 'x' };

describe('syncNudge', () => {
  it('sends a nudge changed on this phone, once', async () => {
    const local = phone({ ...base, nudge: { time: '18:30', moments: ['dinner'] }, nudgeUnsent: true });
    const s = server();
    await syncNudge(local, s.backend, ids, { address: null, week: [], userAgent: '' });
    expect(s.nudge()).toEqual({ time: '18:30', moments: ['dinner'] });
    expect(local.family()?.nudgeUnsent).toBe(false);
    await syncNudge(local, s.backend, ids, { address: null, week: [], userAgent: '' });
    expect(s.calls).toEqual(['setNudge']);
  });

  it("brings down the other parent's nudge when this phone has no change", async () => {
    const local = phone({ ...base, nudge: { time: '18:30', moments: ['dinner'] } });
    const s = server({ time: '19:00', moments: ['bath'] });
    await syncNudge(local, s.backend, ids, { address: null, week: [], userAgent: '' });
    expect(local.family()?.nudge).toEqual({ time: '19:00', moments: ['bath'] });
    expect(s.calls).toEqual([]);
  });

  it('never overwrites a Save made on this phone while it waited for the server', async () => {
    const local = phone({ ...base });
    const s = server({ time: '18:30', moments: ['dinner'] });
    const slow = s.backend.getNudge;
    s.backend.getNudge = async (f) => {
      const old = await slow(f);
      // The parent taps Save (9pm) while the back-up is waiting on the server.
      await local.saveFamily({ ...local.family()!, nudge: { time: '21:00', moments: ['dinner'] }, nudgeUnsent: true });
      return old;
    };
    await syncNudge(local, s.backend, ids, { address: null, week: [], userAgent: '' });
    expect(local.family()?.nudge?.time).toBe('21:00');
    expect(local.family()?.nudgeUnsent).toBe(true);
  });

  it('saves this browser for this parent, and removes an old address', async () => {
    const local = phone({ ...base, pushEndpoint: 'https://push.example/old' });
    const s = server();
    s.addresses.set('https://push.example/old', 'm1');
    await syncNudge(local, s.backend, ids, { address, week: [], userAgent: 'ua' });
    expect([...s.addresses.entries()]).toEqual([['https://push.example/a', 'm1']]);
    expect(local.family()?.pushEndpoint).toBe('https://push.example/a');
  });

  it('removes the address when alerts are switched off', async () => {
    const local = phone({ ...base, pushEndpoint: 'https://push.example/a' });
    const s = server();
    s.addresses.set('https://push.example/a', 'm1');
    await syncNudge(local, s.backend, ids, { address: null, week: [], userAgent: '' });
    expect(s.addresses.size).toBe(0);
    expect(local.family()?.pushEndpoint).toBeUndefined();
  });

  it('sends the week of questions', async () => {
    const local = phone(base);
    const s = server();
    const week: DayQuestion[] = [{ childId: 'c', forDate: '2026-12-11', questionId: 'Q20', source: 'daily', status: 'waiting' }];
    await syncNudge(local, s.backend, ids, { address: null, week, userAgent: '' });
    expect(s.week()).toEqual(week);
  });
});

describe('weekOfQuestions', () => {
  const maya: Child = { id: '11111111-1111-4111-8111-111111111111', name: 'Maya', birthday: '2023-03-14', pal: 'tri', order: 0 };
  const today = new Date(2026, 11, 11, 20, 0);

  function answer(questionId: string, day: string): Answer {
    return {
      id: `a-${day}`,
      childId: maya.id,
      questionId,
      questionText: '',
      dateKey: day,
      recordedAt: `${day}T12:00:00Z`,
      ageYears: 3,
      durationMs: 1000,
      mimeType: 'audio/webm',
      favourite: false,
    };
  }

  it('gives 7 days per child, starting today', () => {
    const rows = weekOfQuestions([maya], [], today, {});
    expect(rows.map((r) => r.forDate)).toEqual(['2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17']);
    expect(rows.every((r) => r.status === 'waiting' && r.source === 'daily')).toBe(true);
  });

  it("uses the swapped question for today, and today's answer once saved", () => {
    expect(weekOfQuestions([maya], [], today, { [maya.id]: { questionId: 'Q30', swapped: true } })[0]).toMatchObject({
      questionId: 'Q30',
      source: 'swap',
    });
    expect(weekOfQuestions([maya], [answer('Q31', '2026-12-11')], today, {})[0]).toMatchObject({
      questionId: 'Q31',
      status: 'answered',
    });
  });

  it("doesn't repeat today's answer later in the week", () => {
    const first = weekOfQuestions([maya], [], today, {})[0].questionId;
    const rows = weekOfQuestions([maya], [answer(first, '2026-12-11')], today, {});
    expect(rows.slice(1).map((r) => r.questionId)).not.toContain(first);
  });

  it('leaves out children that never go to the server', () => {
    expect(weekOfQuestions([{ ...maya, id: 'demo-maya' }], [], today, {})).toEqual([]);
  });
});
