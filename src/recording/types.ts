/** A finished recording, held in memory until the parent taps Keep it. */
export type Take = {
  audio: ArrayBuffer;
  mimeType: string;
  durationMs: number;
};

export type StartResult = 'recording' | 'denied' | 'no-mic' | 'unsupported';

export type Recorder = {
  /** Asks for the mic on first use (screen 1.7 is the browser's own box). */
  start(): Promise<StartResult>;
  /** Stops and returns the take. The mic turns off. */
  stop(): Promise<Take | null>;
  /** Stops and throws the take away. */
  cancel(): void;
  /**
   * Called if recording stops by itself because the screen locked or the
   * parent switched apps. The take so far is kept.
   */
  onInterrupted(cb: ((take: Take | null) => void) | null): void;
};

/** Where a clip's sound comes from: bytes saved on the phone, or a file on our own site (demo clips). */
export type ClipSource = { audio: ArrayBuffer; mimeType: string } | { uri: string };

/** Plays one clip. */
export type Playback = {
  play(): Promise<void>;
  pause(): void;
  onEnd(cb: (() => void) | null): void;
  dispose(): void;
};

/** Steps on 1.16 to turn the mic back on, for the browser in use. */
export type MicHelp = { steps: string[] };
