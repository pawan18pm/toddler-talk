// Types for the platform files: supabase.web.ts and supabase.native.ts.
// The bundler picks the right one; the app imports '@/backend/supabase'.
import type { SupabaseClient } from '@supabase/supabase-js';

/** The connection to our Supabase project, or null when it isn't set up (no keys, or the Android app for now). */
export declare const supabase: SupabaseClient | null;

/** Where Google sends the parent back to after signing in. */
export declare function authReturnUrl(): string;
