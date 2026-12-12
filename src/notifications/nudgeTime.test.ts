import { describe, expect, it } from '@jest/globals';

import { cleanMoments, clockParts, clockText, isTime, stepTime, toggleMoment } from './nudgeTime';

describe('nudge time', () => {
  it('steps by 15 minutes and wraps round midnight', () => {
    expect(stepTime('18:30', 1)).toBe('18:45');
    expect(stepTime('18:30', -1)).toBe('18:15');
    expect(stepTime('23:45', 1)).toBe('00:00');
    expect(stepTime('00:00', -1)).toBe('23:45');
  });

  it('snaps an odd time onto the 15-minute grid', () => {
    expect(stepTime('18:37', 1)).toBe('18:45');
    expect(stepTime('18:37', -1)).toBe('18:30');
  });

  it('shows the time as the prototypes do', () => {
    expect(clockParts('18:30')).toEqual({ clock: '6:30', ampm: 'pm' });
    expect(clockParts('00:15')).toEqual({ clock: '12:15', ampm: 'am' });
    expect(clockParts('12:00')).toEqual({ clock: '12:00', ampm: 'pm' });
    expect(clockText('07:05')).toBe('7:05am');
  });

  it('checks times', () => {
    expect(isTime('18:30')).toBe(true);
    expect(isTime('24:00')).toBe(false);
    expect(isTime('6:30')).toBe(false);
  });

  it('keeps moments known, ordered and unique', () => {
    expect(cleanMoments(['bedtime', 'dinner', 'dinner', 'party'])).toEqual(['dinner', 'bedtime']);
    expect(toggleMoment(['dinner'], 'bath')).toEqual(['dinner', 'bath']);
    expect(toggleMoment(['dinner', 'bath'], 'dinner')).toEqual(['bath']);
  });
});
