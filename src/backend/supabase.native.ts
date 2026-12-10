import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * The Android app has no back-up yet: it arrives with the bonus APK slice,
 * which needs its own session storage and sign-in return. Until then the app
 * works on the phone only, as it did on Day 1.
 */
export const supabase: SupabaseClient | null = null;

export function authReturnUrl(): string {
  return 'toddlertalk://auth-callback';
}
