import type { SupabaseClient } from '@supabase/supabase-js';

import { cleanMoments, isTime, type NudgeSettings } from '@/notifications/nudgeTime';
import type { PushAddress } from '@/notifications/types';
import type { DayQuestion } from '@/notifications/week';
import type { LocalStore } from '@/storage/types';

/**
 * 🔒 Sends the daily nudge's details to the server after a back-up, so the
 * server can send tonight's nudge (it can only reach families that are backed up):
 * - the nudge time and good moments (shared by the family's parents),
 * - this browser's push address, linked to this parent only,
 * - the next 7 days of questions, so the nudge can name tonight's one.
 *
 * Every call runs as the signed-in parent, so the access rules decide what
 * it can touch: their own family, and their own browsers.
 */
export type NudgeBackend = {
  getNudge(familyId: string): Promise<NudgeSettings>;
  setNudge(familyId: string, nudge: NudgeSettings): Promise<void>;
  savePushAddress(memberId: string, address: PushAddress, userAgent: string): Promise<void>;
  removePushAddress(endpoint: string): Promise<void>;
  /** Is this browser's address on the server, for this parent? (Read back after saving.) */
  hasPushAddress(endpoint: string): Promise<boolean>;
  saveWeek(rows: DayQuestion[]): Promise<void>;
};

export async function syncNudge(
  local: LocalStore,
  backend: NudgeBackend,
  ids: { familyId: string; memberId: string },
  opts: { address: PushAddress | null; week: DayQuestion[]; userAgent: string },
): Promise<void> {
  let family = await local.getFamily();
  if (!family) return;

  // 1. The nudge: this phone's change wins until the server has it; otherwise the server's
  //    copy comes down (the other parent may have changed it).
  if (family.nudgeUnsent && family.nudge) {
    await backend.setNudge(ids.familyId, family.nudge);
    family = { ...family, nudgeUnsent: false };
    await local.saveFamily(family);
  } else {
    const server = await backend.getNudge(ids.familyId);
    // Read again: a Save on this phone while we waited must not be overwritten by the old copy.
    const latest = (await local.getFamily()) ?? family;
    if (latest.nudgeUnsent) return;
    family = latest;
    const same = family.nudge && family.nudge.time === server.time && family.nudge.moments.join() === server.moments.join();
    if (!same) {
      family = { ...family, nudge: server };
      await local.saveFamily(family);
    }
  }

  // 2. This browser's push address. An old one (alerts switched off, or the browser
  //    made a new one) is removed so nothing is sent to it.
  const endpoint = opts.address?.endpoint;
  if (opts.address) await backend.savePushAddress(ids.memberId, opts.address, opts.userAgent);
  if (family.pushEndpoint && family.pushEndpoint !== endpoint) await backend.removePushAddress(family.pushEndpoint);
  if (family.pushEndpoint !== endpoint) {
    family = { ...family, pushEndpoint: endpoint };
    await local.saveFamily(family);
  }

  // 3. The week's questions.
  if (opts.week.length > 0) await backend.saveWeek(opts.week);
}

/** The real one, through Supabase. */
export function supabaseNudgeBackend(db: SupabaseClient): NudgeBackend {
  async function must<T>(p: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> {
    const { data, error } = await p;
    if (error) throw new Error(error.message);
    return data;
  }

  return {
    async getNudge(familyId) {
      const row = (await must(db.from('families').select('nudge_time, nudge_moments').eq('id', familyId).maybeSingle())) as {
        nudge_time: string | null;
        nudge_moments: string[] | null;
      } | null;
      const time = row?.nudge_time ? row.nudge_time.slice(0, 5) : null;
      return { time: time && isTime(time) ? time : null, moments: cleanMoments(row?.nudge_moments ?? []) };
    },

    async setNudge(familyId, nudge) {
      await must(
        db
          .from('families')
          .update({ nudge_time: nudge.time, nudge_moments: cleanMoments(nudge.moments) })
          .eq('id', familyId),
      );
    },

    async savePushAddress(memberId, a, userAgent) {
      await must(
        db.from('push_subscriptions').upsert(
          { member_id: memberId, endpoint: a.endpoint, p256dh: a.p256dh, auth: a.auth, user_agent: userAgent.slice(0, 300), failed_at: null },
          { onConflict: 'endpoint' },
        ),
      );
    },

    async removePushAddress(endpoint) {
      await must(db.from('push_subscriptions').delete().eq('endpoint', endpoint));
    },

    async hasPushAddress(endpoint) {
      const rows = (await must(db.from('push_subscriptions').select('id').eq('endpoint', endpoint).limit(1))) as unknown[] | null;
      return (rows ?? []).length > 0;
    },

    async saveWeek(rows) {
      await must(
        db.from('daily_questions').upsert(
          rows.map((r) => ({ child_id: r.childId, for_date: r.forDate, question_id: r.questionId, source: r.source, status: r.status })),
          { onConflict: 'child_id,for_date' },
        ),
      );
    },
  };
}
