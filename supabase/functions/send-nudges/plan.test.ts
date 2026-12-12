import { describe, expect, it } from '@jest/globals';

import { isDue, localClock, MAX_BODY, nudgeText, pickMoment, timeToMinutes } from './plan';

describe('localClock', () => {
  it("reads the family's own day and time", () => {
    // 13:00 UTC is 18:30 in India.
    expect(localClock(new Date('2026-12-11T13:00:00Z'), 'Asia/Kolkata')).toEqual({ date: '2026-12-11', minutes: 18 * 60 + 30 });
    // 19:00 UTC is already the next day in India.
    expect(localClock(new Date('2026-12-11T19:00:00Z'), 'Asia/Kolkata').date).toBe('2026-12-12');
  });
});

describe('isDue', () => {
  const at = timeToMinutes('18:30') as number;
  it('is due from the nudge time, for an hour', () => {
    expect(isDue('18:30:00', at)).toBe(true);
    expect(isDue('18:30:00', at + 14)).toBe(true);
    expect(isDue('18:30:00', at + 59)).toBe(true);
  });
  it('never early, and not after the hour', () => {
    expect(isDue('18:30:00', at - 1)).toBe(false);
    expect(isDue('18:30:00', at + 60)).toBe(false);
  });
  it('ignores a broken time', () => {
    expect(isDue('nope', at)).toBe(false);
  });
});

describe('pickMoment', () => {
  it('takes turns by day, and skips unknown ones', () => {
    expect(pickMoment(['dinner', 'bath'], '2026-12-10')).toBe('dinner');
    expect(pickMoment(['dinner', 'bath'], '2026-12-11')).toBe('bath');
    expect(pickMoment(['party'], '2026-12-11')).toBeNull();
    expect(pickMoment([], '2026-12-11')).toBeNull();
  });
});

describe('nudgeText', () => {
  const maya = { name: 'Maya', question: { text: 'What colour is a happy day?', pal: 'tri' }, answered: false };

  it('names the child, the pal and the question (2.1)', () => {
    expect(nudgeText([maya], 'dinner')).toEqual({
      title: 'A good one for dinner tonight',
      body: 'Tri wants to ask Maya: “What colour is a happy day?”',
    });
  });

  it("fills in the child's name, never she or her", () => {
    const text = nudgeText([{ ...maya, question: { text: 'What does {name} dream about?', pal: 'arch' } }], null);
    expect(text?.body).toBe('Arch wants to ask Maya: “What does Maya dream about?”');
    expect(text?.title).toBe('Tonight’s question is ready');
  });

  it("still nudges when the phone hasn't sent tonight's question", () => {
    expect(nudgeText([{ ...maya, question: null }], 'bath')?.body).toBe('Tonight’s question for Maya is waiting.');
  });

  it('is one nudge for several children (3.1)', () => {
    const ivy = { name: 'Ivy', question: null, answered: false };
    expect(nudgeText([maya, ivy], 'car')).toEqual({ title: 'A good one for the car tonight', body: '2 questions waiting, Maya and Ivy.' });
    expect(nudgeText([maya, { ...ivy, answered: true }], null)?.body).toContain('Tri wants to ask Maya');
  });

  it('sends nothing once everyone has answered today', () => {
    expect(nudgeText([{ ...maya, answered: true }], 'dinner')).toBeNull();
  });

  it('keeps the body short', () => {
    const long = nudgeText([{ ...maya, question: { text: 'x'.repeat(400), pal: 'tri' } }], null);
    expect(long?.body.length).toBe(MAX_BODY);
  });
});
