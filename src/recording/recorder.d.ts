// Types for the platform files: recorder.web.ts and recorder.native.ts.
import type { MicHelp, Playback, Recorder } from './types';

export declare const recorder: Recorder;
export declare function createPlayback(audio: ArrayBuffer, mimeType: string): Playback;
export declare function micHelp(): MicHelp;
