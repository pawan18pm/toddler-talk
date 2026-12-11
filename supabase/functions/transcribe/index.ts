/**
 * 🔒 transcribe: writes out one answer's words with Groq Whisper (English only).
 *
 * The app calls this right after an answer is backed up, and again later if it
 * failed (at most 3 tries per answer per phone).
 *
 * Safety, in plain words:
 * - It runs AS THE SIGNED-IN PARENT. Every read and write uses the parent's
 *   own sign-in, so the database's access rules decide what it can touch:
 *   another family's answer simply looks "not found". The all-powerful
 *   service key is never used here.
 * - The Groq key lives only in Supabase secrets (GROQ_API_KEY), never in the app.
 * - Words a parent has edited are never overwritten.
 * - Logs hold only the answer id and the outcome: no audio, words or tokens.
 */
import { createClient } from 'npm:@supabase/supabase-js@2';

import { cleanTranscript, type WhisperReply } from './clean.ts';

const GROQ_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
/** Swap the model here if Groq changes its free tier (one line). */
const MODEL = 'whisper-large-v3';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EXT: Record<string, string> = { 'audio/mp4': 'm4a', 'audio/webm': 'webm' };

/** Only our own website may call this from a browser (the sign-in token is the real lock). */
const ORIGINS = new Set(['https://toddler-talk-blush.vercel.app', 'http://localhost:8081']);

function cors(origin: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin && ORIGINS.has(origin) ? origin : 'https://toddler-talk-blush.vercel.app',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

type Outcome = { status: 'done' | 'failed' | 'skipped'; words?: string };

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get('Origin')), 'Content-Type': 'application/json' };
  const reply = (code: number, body: Outcome | { error: string }) => new Response(JSON.stringify(body), { status: code, headers });

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply(405, { error: 'POST only' });

  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return reply(401, { error: 'Sign in first' });

  const url = Deno.env.get('SUPABASE_URL');
  const publicKey = Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_PUBLISHABLE_KEY');
  const groqKey = Deno.env.get('GROQ_API_KEY');
  if (!url || !publicKey || !groqKey) return reply(500, { error: 'Not set up' });

  // The parent's own sign-in: access rules apply to everything below.
  const db = createClient(url, publicKey, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData } = await db.auth.getUser(auth.slice('Bearer '.length));
  if (!userData.user) return reply(401, { error: 'Sign in first' });

  let answerId: unknown;
  try {
    answerId = (await req.json())?.answerId;
  } catch {
    return reply(400, { error: 'Bad request' });
  }
  if (typeof answerId !== 'string' || !UUID.test(answerId)) return reply(400, { error: 'Bad request' });

  const { data: row } = await db
    .from('answers')
    .select('id, transcript_status, recordings(storage_path, mime_type)')
    .eq('id', answerId)
    .maybeSingle();
  if (!row) return reply(404, { error: 'Not found' });
  if (row.transcript_status !== 'pending' && row.transcript_status !== 'failed') return reply(200, { status: 'skipped' });

  const rec = (Array.isArray(row.recordings) ? row.recordings[0] : row.recordings) as { storage_path: string; mime_type: string } | null;
  const ext = rec ? EXT[rec.mime_type] : undefined;
  if (!rec || !ext) return reply(404, { error: 'Not found' });

  const markFailed = async (why: string) => {
    console.log(JSON.stringify({ answerId, outcome: 'failed', why }));
    await db.from('answers').update({ transcript_status: 'failed' }).eq('id', answerId).in('transcript_status', ['pending', 'failed']);
    return reply(200, { status: 'failed' });
  };

  const { data: audio, error: audioError } = await db.storage.from('audio').download(rec.storage_path);
  if (audioError || !audio) return markFailed('audio');

  // Send the clip to Groq over HTTPS, for this one purpose.
  const form = new FormData();
  form.append('file', new File([audio], `answer.${ext}`, { type: rec.mime_type }));
  form.append('model', MODEL);
  form.append('language', 'en');
  form.append('response_format', 'verbose_json');
  form.append('temperature', '0');

  let words: string;
  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${groqKey}` },
      body: form,
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) return markFailed(`groq ${res.status}`);
    words = cleanTranscript((await res.json()) as WhisperReply);
  } catch {
    return markFailed('groq unreachable');
  }

  // Only fills words that are still waiting: a parent's edit always wins.
  const { error: saveError } = await db
    .from('answers')
    .update({ transcript: words, transcript_status: 'done' })
    .eq('id', answerId)
    .in('transcript_status', ['pending', 'failed']);
  if (saveError) return markFailed('save');

  console.log(JSON.stringify({ answerId, outcome: 'done' }));
  return reply(200, { status: 'done', words });
});
