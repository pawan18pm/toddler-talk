import { describe, expect, it } from '@jest/globals';

import { QUESTIONS } from './bank';
import { ageBand, ageInYears, ageLine, fillName, PAL_ROTATION, pickTodaysQuestion, swapQuestion, type PickInput } from './pick';

const base: PickInput = {
  childId: 'child-1',
  childName: 'Maya',
  birthday: '2023-03-14',
  answeredIds: [],
  childCount: 1,
  on: new Date(2026, 11, 7, 10, 0),
};

describe('question bank', () => {
  it('has 60 questions, 15 per age band', () => {
    expect(QUESTIONS).toHaveLength(60);
    for (const band of ['1-2', '2-3', '3-4', '4-5']) {
      expect(QUESTIONS.filter((q) => q.band === band)).toHaveLength(15);
    }
  });

  it('never says she or her', () => {
    for (const q of QUESTIONS) {
      expect(`${q.text} ${q.tip}`).not.toMatch(/\b(she|her|hers)\b/i);
    }
  });
});

describe('age', () => {
  it('counts whole years, turning over on the birthday', () => {
    expect(ageInYears('2023-03-14', new Date(2026, 2, 13))).toBe(2);
    expect(ageInYears('2023-03-14', new Date(2026, 2, 14))).toBe(3);
  });

  it('maps ages to the four yearly bands', () => {
    expect(ageBand(0)).toBe('1-2');
    expect(ageBand(1)).toBe('1-2');
    expect(ageBand(2)).toBe('2-3');
    expect(ageBand(3)).toBe('3-4');
    expect(ageBand(4)).toBe('4-5');
    expect(ageBand(6)).toBe('4-5');
  });

  it('writes the Add your child line', () => {
    expect(ageLine(3)).toBe('Age 3 · questions for 3–4s');
  });
});

describe('pickTodaysQuestion', () => {
  it('picks from the child’s age band', () => {
    expect(pickTodaysQuestion(base).band).toBe('3-4');
    expect(pickTodaysQuestion({ ...base, birthday: '2025-01-01' }).band).toBe('1-2');
  });

  it('gives the same question all day', () => {
    const morning = pickTodaysQuestion({ ...base, on: new Date(2026, 11, 7, 7, 0) });
    const night = pickTodaysQuestion({ ...base, on: new Date(2026, 11, 7, 23, 30) });
    expect(night.id).toBe(morning.id);
  });

  it('rotates the four pals day by day', () => {
    const pals = [0, 1, 2, 3].map((i) => pickTodaysQuestion({ ...base, on: new Date(2026, 11, 7 + i) }).pal);
    expect(new Set(pals).size).toBe(4);
  });

  it('skips questions already answered', () => {
    const first = pickTodaysQuestion(base);
    const next = pickTodaysQuestion({ ...base, answeredIds: [first.id] });
    expect(next.id).not.toBe(first.id);
    expect(next.pal).toBe(first.pal);
  });

  it('still picks something when every question is answered', () => {
    const all = QUESTIONS.map((q) => q.id);
    expect(pickTodaysQuestion({ ...base, answeredIds: all }).band).toBe('3-4');
  });

  it('asks about a sister only when there is more than one child', () => {
    for (let i = 0; i < 60; i++) {
      const on = new Date(2026, 0, 1 + i);
      expect(pickTodaysQuestion({ ...base, on }).id).not.toBe('Q33');
    }
  });

  it('fills in the child’s name', () => {
    expect(fillName('Then tell {name} yours.', 'Maya')).toBe('Then tell Maya yours.');
    const picked = pickTodaysQuestion(base);
    expect(picked.askTip).not.toContain('{name}');
  });
});

describe('swapQuestion', () => {
  it('gives another question from the same age band, hosted by the next pal', () => {
    const first = pickTodaysQuestion(base);
    const swapped = swapQuestion(base, [first.id]);
    expect(swapped.id).not.toBe(first.id);
    expect(swapped.band).toBe(first.band);
    const next = PAL_ROTATION[(PAL_ROTATION.indexOf(first.pal) + 1) % 4];
    expect(swapped.pal).toBe(next);
  });

  it('never repeats a question already shown today', () => {
    const shown = [pickTodaysQuestion(base).id];
    for (let i = 0; i < 10; i++) shown.push(swapQuestion(base, shown).id);
    expect(new Set(shown).size).toBe(shown.length);
  });

  it('skips answered questions while others are left', () => {
    const first = pickTodaysQuestion(base);
    const wouldBe = swapQuestion(base, [first.id]);
    const again = swapQuestion({ ...base, answeredIds: [wouldBe.id] }, [first.id]);
    expect(again.id).not.toBe(wouldBe.id);
  });

  it('keeps going after every question in the band has been shown', () => {
    const band = QUESTIONS.filter((q) => q.band === '3-4' && !q.siblingsOnly).map((q) => q.id);
    const swapped = swapQuestion(base, band);
    expect(swapped.band).toBe('3-4');
    expect(swapped.id).not.toBe(band[band.length - 1]);
  });

  it('fills in the child’s name', () => {
    expect(swapQuestion(base, []).askTip).not.toContain('{name}');
  });
});
