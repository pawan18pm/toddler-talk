// Types for the platform files: recorder.web.ts and recorder.native.ts.
import type { ClipSource, MicHelp, Playback, Recorder } from './types';

export declare const recorder: Recorder;
export declare function createPlayback(source: ClipSource): Playback;
export declare function micHelp(): MicHelp;
