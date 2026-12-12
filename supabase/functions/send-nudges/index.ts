/**
 * 🔒 send-nudges: sends each family's one daily nudge (2.1 The nudge), as Web Push.
 *
 * pg_cron calls this every 15 minutes (migration 20261211000001_nudge_cron.sql).
 *
 * Safety, in plain words:
 * - Only the scheduled job can call it: it must send the shared secret
 *   NUDGE_CRON_SECRET (kept in Supabase secrets and Vault, never in the app).
 *   Everyone else gets 401. It takes no input.
 * - It uses the service role key, because it has to look at every family's
 *   nudge time. That key never leaves this function. It reads only what a
 *   nudge needs (nudge time, child first names, tonight's question, the
 *   parents' push addresses) and writes only the "sent" record and dead addresses.
 * - One nudge a day: the "sent" record is claimed first, and the database
 *   allows only one per family per day, even if two runs overlap.
 * - Only parents get nudges, never Grandma or other family members.
 * - The nudge text is encrypted for each browser (Web Push), so the push
 *   service passing it on (Google's or Apple's) can't read it.
 * - Logs hold only counts: no names, questions or addresses.
 */
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

import { isDue, localClock, nudgeText, pickMoment, type ChildTonight } from './plan.ts';

/** Keeps a nudge for 4 hours if the phone is off; after that it's stale. */
const TTL_SECONDS = 4 * 60 * 60;
const SITE = 'https://toddler-talk-blush.vercel.app';

/** Compares the secret without leaking how much of it matched. */
function sameSecret(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** The server key: the classic service role key, or the newer secret key. */
function serverKey(): string | undefined {
  const classic = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (classic) return classic;
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
    return keys.default ?? Object.values(keys)[0];
  } catch {
    return undefined;
  }
}

type Counts = { due: number; sent: number; failed: number; removed: number; skipped: number };

Deno.serve(async (req) => {
  const reply = (code: number, body: Counts | { error: string }) =>
    new Response(JSON.stringify(body), { status: code, headers: { 'Content-Type': 'application/json' } });

  if (req.method !== 'POST') return reply(405, { error: 'POST only' });
  const secret = Deno.env.get('NUDGE_CRON_SECRET');
  const given = req.headers.get('x-nudge-secret');
  if (!secret || secret.length < 32 || !given || !sameSecret(secret, given)) return reply(401, { error: 'Not allowed' });

  const url = Deno.env.get('SUPABASE_URL');
  const key = serverKey();
  const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY');
  const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY');
  if (!url || !key || !vapidPublic || !vapidPrivate) return reply(500, { error: 'Not set up' });
  webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') ?? SITE, vapidPublic, vapidPrivate);

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const counts: Counts = { due: 0, sent: 0, failed: 0, removed: 0, skipped: 0 };
  const now = new Date();

  const { data: families, error } = await db
    .from('families')
    .select('id, time_zone, nudge_time, nudge_moments')
    .not('nudge_time', 'is', null)
    .is('deletion_scheduled_for', null);
  if (error) {
    console.log(JSON.stringify({ outcome: 'families-read-failed' }));
    return reply(500, { error: 'Read failed' });
  }

  for (const fam of families ?? []) {
    let clock: { date: string; minutes: number };
    try {
      clock = localClock(now, fam.time_zone);
    } catch {
      continue;
    }
    if (!isDue(fam.nudge_time, clock.minutes)) continue;

    // The family's parents' browsers.
    const { data: subs } = await db
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth, family_members!inner(family_id, role, removed_at)')
      .eq('family_members.family_id', fam.id)
      .eq('family_members.role', 'parent')
      .is('family_members.removed_at', null);
    if (!subs || subs.length === 0) continue;

    // Tonight's question per child, as the phone picked it.
    const { data: kids } = await db.from('children').select('id, name').eq('family_id', fam.id).is('removed_at', null).order('created_at');
    if (!kids || kids.length === 0) continue;
    const { data: days } = await db
      .from('daily_questions')
      .select('child_id, status, questions(text, host_pal)')
      .in(
        'child_id',
        kids.map((k) => k.id),
      )
      .eq('for_date', clock.date);
    const byChild = new Map((days ?? []).map((d) => [d.child_id as string, d]));
    const tonight: ChildTonight[] = kids.map((k) => {
      const d = byChild.get(k.id);
      const q = d ? ((Array.isArray(d.questions) ? d.questions[0] : d.questions) as { text: string; host_pal: string } | null) : null;
      return { name: k.name, question: q ? { text: q.text, pal: q.host_pal } : null, answered: d?.status === 'answered' };
    });
    const text = nudgeText(tonight, pickMoment(fam.nudge_moments ?? [], clock.date));
    if (!text) {
      counts.skipped += 1;
      continue;
    }

    // Claim today's one nudge. If it's already claimed, another run sent it.
    const claim = await db.from('notifications_sent').insert({ family_id: fam.id, kind: 'daily', for_date: clock.date });
    if (claim.error) continue;
    counts.due += 1;

    let delivered = 0;
    for (const s of subs) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(text), {
          TTL: TTL_SECONDS,
          urgency: 'normal',
        });
        delivered += 1;
        counts.sent += 1;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          // The browser dropped this address: never send to it again.
          await db.from('push_subscriptions').delete().eq('id', s.id);
          counts.removed += 1;
        } else {
          await db.from('push_subscriptions').update({ failed_at: now.toISOString() }).eq('id', s.id);
          counts.failed += 1;
        }
      }
    }
    // Nothing got through (e.g. the push service was down): free the claim so the next run tries again.
    if (delivered === 0) {
      await db.from('notifications_sent').delete().match({ family_id: fam.id, kind: 'daily', for_date: clock.date });
    }
  }

  console.log(JSON.stringify(counts));
  return reply(200, counts);
});
