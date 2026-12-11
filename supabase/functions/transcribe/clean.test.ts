import { describe, expect, it } from '@jest/globals';

import { cleanTranscript, MAX_WORDS } from './clean';

describe('cleanTranscript', () => {
  it('keeps what was said, tidied', () => {
    expect(cleanTranscript({ segments: [{ text: ' Pink. ', no_speech_prob: 0.05 }, { text: 'Because  pink is cuddly.', no_speech_prob: 0.1 }] })).toBe(
      'Pink. Because pink is cuddly.',
    );
  });

  it('drops parts Whisper thinks were silence', () => {
    expect(cleanTranscript({ segments: [{ text: 'A dinosaur.', no_speech_prob: 0.1 }, { text: 'Roar roar.', no_speech_prob: 0.8 }] })).toBe('A dinosaur.');
  });

  it('drops phrases Whisper invents over silence, so a quiet clip has no words', () => {
    expect(cleanTranscript({ segments: [{ text: ' Thank you.', no_speech_prob: 0.35 }] })).toBe('');
    // …but keeps them when the child clearly said them.
    expect(cleanTranscript({ segments: [{ text: 'Thank you.', no_speech_prob: 0.01 }] })).toBe('Thank you.');
  });

  it('falls back to the plain text when there are no segments', () => {
    expect(cleanTranscript({ text: '  Moon cheese ' })).toBe('Moon cheese');
    expect(cleanTranscript({})).toBe('');
  });

  it('never keeps more than the database allows', () => {
    expect(cleanTranscript({ text: 'la '.repeat(1500) }).length).toBeLessThanOrEqual(MAX_WORDS);
  });
});
