import type { ClipSource, MicHelp, Playback, Recorder, StartResult, Take } from './types';

/**
 * Recording in the browser with the built-in MediaRecorder (no install).
 * Chrome records WebM or MP4, Safari records MP4. We keep whatever the phone
 * makes: no conversion (architecture.md).
 *
 * The mic is only on between start() and stop()/cancel(). Nothing is sent anywhere.
 */
const PREFERRED_TYPES = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return undefined;
  return PREFERRED_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
}

function createRecorder(): Recorder {
  let media: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let chunks: Blob[] = [];
  let startedAt = 0;
  let interruptedCb: ((take: Take | null) => void) | null = null;
  let finishing: Promise<Take | null> | null = null;

  const releaseMic = () => {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
  };

  const onHidden = () => {
    if (document.visibilityState === 'hidden' && media?.state === 'recording') {
      void finish().then((take) => interruptedCb?.(take));
    }
  };

  function finish(): Promise<Take | null> {
    if (finishing) return finishing;
    const rec = media;
    if (!rec || rec.state === 'inactive') return Promise.resolve(null);
    finishing = new Promise<Take | null>((resolve) => {
      rec.onstop = async () => {
        const durationMs = Date.now() - startedAt;
        const type = rec.mimeType || chunks[0]?.type || 'audio/webm';
        const blob = new Blob(chunks, { type });
        chunks = [];
        releaseMic();
        document.removeEventListener('visibilitychange', onHidden);
        media = null;
        finishing = null;
        if (blob.size === 0) return resolve(null);
        resolve({ audio: await blob.arrayBuffer(), mimeType: type.split(';')[0], durationMs });
      };
      rec.stop();
    });
    return finishing;
  }

  return {
    async start(): Promise<StartResult> {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return 'unsupported';
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } });
      } catch (e) {
        const name = (e as DOMException)?.name;
        if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'no-mic';
        if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
        return 'unsupported';
      }
      const mimeType = pickMimeType();
      media = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: 32_000 });
      chunks = [];
      media.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      // Ask for a piece every second, so an interruption loses almost nothing.
      media.start(1000);
      startedAt = Date.now();
      document.addEventListener('visibilitychange', onHidden);
      return 'recording';
    },
    stop: () => finish(),
    cancel() {
      if (media && media.state !== 'inactive') {
        media.onstop = null;
        media.stop();
      }
      media = null;
      chunks = [];
      finishing = null;
      releaseMic();
      document.removeEventListener('visibilitychange', onHidden);
    },
    onInterrupted(cb) {
      interruptedCb = cb;
    },
  };
}

export const recorder: Recorder = createRecorder();

export function createPlayback(source: ClipSource): Playback {
  // Saved bytes get a temporary blob: address; demo clips already have one on our own site.
  const blobUrl = 'uri' in source ? null : URL.createObjectURL(new Blob([source.audio], { type: source.mimeType }));
  const el = new Audio(blobUrl ?? ('uri' in source ? source.uri : ''));
  el.preload = 'auto';
  return {
    play: () => el.play(),
    pause: () => el.pause(),
    onEnd(cb) {
      el.onended = cb;
    },
    dispose() {
      el.pause();
      el.onended = null;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    },
  };
}

/** Steps for 1.16, for the browser in use. */
export function micHelp(): MicHelp {
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (isIOS) {
    return {
      steps: [
        'Tap aA in the address bar',
        'Tap Website Settings',
        'Set Microphone to Allow',
        'Come back and tap Try again',
      ],
    };
  }
  if (/Android/.test(ua)) {
    return {
      steps: [
        'Tap the icon left of the web address',
        'Tap Permissions',
        'Turn on Microphone',
        'Come back and tap Try again',
      ],
    };
  }
  return {
    steps: [
      'Click the icon left of the web address',
      'Allow the microphone for this site',
      'Come back and click Try again',
    ],
  };
}
