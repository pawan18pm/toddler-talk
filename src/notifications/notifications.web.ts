import type { AlertState, Notifications, PushAddress } from './types';

/**
 * Web Push for the website (Android Chrome, and iPhone once the site is on
 * the Home Screen, iOS 16.4+).
 *
 * 🔒 The browser makes a private address for this site. The server uses it,
 * with our public VAPID key, to send the one daily nudge. The nudge text is
 * encrypted for this browser only, so the push service passing it on can't
 * read it. Nothing here is secret: the VAPID public key is public by design.
 */
const VAPID_PUBLIC_KEY = process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY ?? '';
const WORKER = '/sw.js';

function hasPush(): boolean {
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

function isIPhone(): boolean {
  if (typeof navigator === 'undefined') return false;
  // iPadOS reports itself as a Mac with touch.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function onHomeScreen(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true;
}

/** The public key in the shape the browser wants (base64url → bytes). */
function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const padded = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function registration(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration(WORKER);
  return existing ?? navigator.serviceWorker.register(WORKER, { scope: '/' });
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration(WORKER);
  return reg ? reg.pushManager.getSubscription() : null;
}

function toAddress(sub: PushSubscription): PushAddress | null {
  const json = sub.toJSON();
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;
  if (!json.endpoint || !p256dh || !auth) return null;
  return { endpoint: json.endpoint, p256dh, auth };
}

async function state(): Promise<AlertState> {
  if (!hasPush()) return isIPhone() && !onHomeScreen() ? 'needs-home-screen' : 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  if (Notification.permission !== 'granted') return 'off';
  try {
    return (await currentSubscription()) ? 'on' : 'off';
  } catch {
    return 'off';
  }
}

async function turnOn(): Promise<AlertState> {
  if (!hasPush()) return state();
  // Safari only shows the prompt if it's asked straight from the tap, before any other waiting.
  const permission = await Notification.requestPermission();
  if (permission === 'denied') return 'blocked';
  if (permission !== 'granted') return 'off';
  if (!VAPID_PUBLIC_KEY) return 'off';
  try {
    const reg = await registration();
    await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }));
    return sub ? 'on' : 'off';
  } catch {
    return 'off';
  }
}

async function address(): Promise<PushAddress | null> {
  if (!hasPush() || Notification.permission !== 'granted') return null;
  try {
    const sub = await currentSubscription();
    return sub ? toAddress(sub) : null;
  } catch {
    return null;
  }
}

export const notifications: Notifications = { state, turnOn, address };
