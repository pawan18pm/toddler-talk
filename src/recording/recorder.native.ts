import type { MicHelp, Playback, Recorder } from './types';

/**
 * Placeholder for the Android app (bonus slice). The real version uses
 * expo-audio (architecture.md). Until then, Record reports "unsupported".
 */
export const recorder: Recorder = {
  start: async () => 'unsupported',
  stop: async () => null,
  cancel: () => {},
  onInterrupted: () => {},
};

export function createPlayback(): Playback {
  return { play: async () => {}, pause: () => {}, onEnd: () => {}, dispose: () => {} };
}

export function micHelp(): MicHelp {
  return { steps: ['Open Settings', 'Tap toddler talk', 'Turn on Microphone'] };
}
