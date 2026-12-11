import type { SupabaseClient } from '@supabase/supabase-js';

import type { PalName } from '@/pals/Pal';

import type { Backend, ServerAnswer, ServerChild, TranscriptResult, WordsStatus } from './backend';

/**
 * 🔒 Back-up through Supabase. Every call runs as the signed-in parent, so the
 * database's access rules decide what it may read or write: a parent can only
 * touch their own family's rows and their own family's audio folder.
 */
export function supabaseBackend(db: SupabaseClient): Backend {
  async function must<T>(p: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> {
    const { data, error } = await p;
    if (error) throw new Error(error.message);
    return data;
  }

  return {
    async myMembership() {
      const user = (await db.auth.getUser()).data.user;
      if (!user) return null;
      const rows = await must(
        db.from('family_members').select('id, family_id, families(created_at)').eq('user_id', user.id).is('removed_at', null).limit(1),
      );
      const row = rows?.[0] as { id: string; family_id: string; families: { created_at: string } | { created_at: string }[] | null } | undefined;
      if (!row) return null;
      const fam = Array.isArray(row.families) ? row.families[0] : row.families;
      return { memberId: row.id, familyId: row.family_id, familyCreatedAt: fam?.created_at ?? new Date(0).toISOString() };
    },

    async createFamily(displayName, timeZone) {
      return must(db.rpc('create_my_family', { display_name: displayName, time_zone: timeZone })) as Promise<string>;
    },

    async logEvent(familyId, memberId, name, props) {
      await must(db.from('events').insert({ family_id: familyId, member_id: memberId, name, props }));
    },

    async upsertChild(familyId, c) {
      await must(db.from('children').upsert({ id: c.id, family_id: familyId, name: c.name, birthday: c.birthday, pal: c.pal }, { onConflict: 'id' }));
    },

    async uploadAudio(path, audio, mimeType) {
      const { error } = await db.storage.from('audio').upload(path, audio, { contentType: mimeType, upsert: true });
      if (error) throw new Error(error.message);
    },

    async upsertRecording(r) {
      await must(
        db.from('recordings').upsert(
          {
            id: r.id,
            family_id: r.familyId,
            storage_path: r.storagePath,
            mime_type: r.mimeType,
            duration_ms: r.durationMs,
            size_bytes: r.sizeBytes,
            recorded_by: r.recordedBy,
            recorded_at: r.recordedAt,
          },
          { onConflict: 'id' },
        ),
      );
    },

    async upsertAnswer(a) {
      await must(
        db.from('answers').upsert(
          {
            id: a.id,
            family_id: a.familyId,
            recording_id: a.id,
            question_id: a.questionId,
            question_text: a.questionText,
            asked_on: a.askedOn,
            is_favourite: a.favourite,
          },
          { onConflict: 'id' },
        ),
      );
    },

    async upsertAnswerChild(answerId, childId, ageMonths) {
      await must(
        db.from('answer_children').upsert({ answer_id: answerId, child_id: childId, age_months_at_answer: ageMonths }, { onConflict: 'answer_id,child_id' }),
      );
    },

    async setFavourite(answerId, favourite) {
      await must(db.from('answers').update({ is_favourite: favourite }).eq('id', answerId));
    },

    async requestTranscript(answerId) {
      const { data, error } = await db.functions.invoke('transcribe', { body: { answerId } });
      if (error) throw new Error(error.message);
      return data as TranscriptResult;
    },

    async saveWords(answerId, words) {
      await must(db.from('answers').update({ transcript: words, transcript_status: 'edited' }).eq('id', answerId));
    },

    async listChildren(familyId) {
      const rows = await must(
        db.from('children').select('id, name, birthday, pal, created_at').eq('family_id', familyId).is('removed_at', null).order('created_at'),
      );
      return (rows ?? []).map(
        (r: { id: string; name: string; birthday: string; pal: PalName; created_at: string }): ServerChild => ({
          id: r.id,
          name: r.name,
          birthday: r.birthday,
          pal: r.pal,
          createdAt: r.created_at,
        }),
      );
    },

    async listAnswers(familyId) {
      const rows = await must(
        db
          .from('answers')
          .select('id, question_id, question_text, asked_on, is_favourite, transcript, transcript_status, recordings(storage_path, mime_type, duration_ms, recorded_at), answer_children(child_id)')
          .eq('family_id', familyId)
          .order('created_at'),
      );
      type Row = {
        id: string;
        question_id: string;
        question_text: string;
        asked_on: string;
        is_favourite: boolean;
        transcript: string | null;
        transcript_status: WordsStatus;
        recordings: Rec | Rec[] | null;
        answer_children: { child_id: string }[] | null;
      };
      type Rec = { storage_path: string; mime_type: string; duration_ms: number; recorded_at: string };
      return ((rows ?? []) as Row[]).flatMap((r): ServerAnswer[] => {
        const rec = Array.isArray(r.recordings) ? r.recordings[0] : r.recordings;
        if (!rec) return [];
        return [
          {
            id: r.id,
            childId: r.answer_children?.[0]?.child_id ?? null,
            questionId: r.question_id,
            questionText: r.question_text,
            askedOn: r.asked_on,
            favourite: r.is_favourite,
            storagePath: rec.storage_path,
            mimeType: rec.mime_type,
            durationMs: rec.duration_ms,
            recordedAt: rec.recorded_at,
            transcript: r.transcript,
            transcriptStatus: r.transcript_status,
          },
        ];
      });
    },

    async downloadAudio(path) {
      const { data, error } = await db.storage.from('audio').download(path);
      if (error || !data) throw new Error(error?.message ?? 'Audio not found');
      return data.arrayBuffer();
    },
  };
}
