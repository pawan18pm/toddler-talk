/**
 * The one clock the app reads. Every date goes through now(), so the tester
 * menu (Later) can move time forward to test anniversaries and the plan clock.
 */
let offsetMs = 0;

export function now(): Date {
  return new Date(Date.now() + offsetMs);
}

/** For the tester menu and tests only. */
export function setClockOffset(ms: number) {
  offsetMs = ms;
}

/** "2026-12-07" in the phone's own time zone. One key per calendar day. */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Whole calendar days from a to b (local dates, ignores the time of day). */
export function daysBetween(a: Date, b: Date): number {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / 86_400_000);
}
