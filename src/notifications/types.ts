/**
 * Where alerts stand on this phone or browser.
 * - on: allowed, and this browser is signed up for the daily nudge
 * - off: not asked yet, or allowed but not signed up
 * - blocked: the parent said no (only the browser's settings can undo it)
 * - needs-home-screen: iPhone Safari, which only allows alerts from the Home Screen
 * - unsupported: this browser can't show alerts at all
 */
export type AlertState = 'on' | 'off' | 'blocked' | 'needs-home-screen' | 'unsupported';

/** 🔒 What the server needs to reach this browser. Sent only once the family is backed up. */
export type PushAddress = { endpoint: string; p256dh: string; auth: string };

/** One interface; notifications.web.ts and notifications.native.ts implement it. */
export type Notifications = {
  state(): Promise<AlertState>;
  /** Asks for alerts (call it straight from a tap) and signs this browser up. */
  turnOn(): Promise<AlertState>;
  /** This browser's push address, if it's signed up. */
  address(): Promise<PushAddress | null>;
};
