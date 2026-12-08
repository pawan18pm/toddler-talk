import { describe, expect, it } from '@jest/globals';

import { dateKey } from '@/lib/now';
import { createMemoryStore } from '@/storage/memoryStore';

import { sampleFamily } from './sampleFamily';

const on = new Date(2026, 11, 8, 10, 0);

describe('sample family (Try the demo)', () => {
  it('has Maya, aged 3, with answers from the last two weeks and none today', () => {
    const { children, answers } = sampleFamily(on);
    expect(children).toHaveLength(1);
    expect(children[0].name).toBe('Maya');
    expect(answers.length).toBeGreaterThanOrEqual(8);
    for (const a of answers) {
      expect(a.ageYears).toBe(3);
      expect(a.dateKey).not.toBe(dateKey(on));
      expect(new Date(a.recordedAt).getTime()).toBeLessThan(on.getTime());
      expect(a.questionText).not.toContain('{name}');
      // Demo clips are files on our own site, never saved bytes.
      expect(a.audio).toBeUndefined();
      expect(a.audioUri).toMatch(/^\/demo\/demo-\d\d\.m4a$/);
    }
    expect(answers.some((a) => a.favourite)).toBe(true);
  });

  it('keeps Maya 3 whatever the date', () => {
    for (const d of [new Date(2027, 0, 31), new Date(2028, 1, 29), new Date(2026, 5, 1)]) {
      expect(sampleFamily(d).answers.every((a) => a.ageYears === 3)).toBe(true);
    }
  });
});

describe('memory store (demo only)', () => {
  it('keeps writes in memory, separate for each store', async () => {
    const one = createMemoryStore(sampleFamily(on));
    const two = createMemoryStore(sampleFamily(on));
    const [first] = await one.listAnswers();
    await one.saveAnswer({ ...first, favourite: !first.favourite });

    expect((await one.listAnswers()).find((a) => a.id === first.id)?.favourite).toBe(!first.favourite);
    expect((await two.listAnswers()).find((a) => a.id === first.id)?.favourite).toBe(first.favourite);
    expect(await one.requestPersistence()).toBe(false);
  });

  it('does not change the seed it was given', async () => {
    const seed = sampleFamily(on);
    const store = createMemoryStore(seed);
    await store.saveAnswer({ ...seed.answers[0], words: 'changed' });
    expect(seed.answers[0].words).not.toBe('changed');
  });
});
