import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * 🔒 The website's connection to Supabase (Mumbai).
 *
 * Both values are public by design: the publishable key only lets a visitor do
 * what the database's access rules allow. The secret keys never ship in the app.
 *
 * Sign-in uses the PKCE flow: Google sends the parent back to /auth-callback
 * with a one-time code, and this client swaps it for a session. The session is
 * kept in this browser's storage, so the parent stays signed in.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;

export function authReturnUrl(): string {
  return `${window.location.origin}/auth-callback`;
}
