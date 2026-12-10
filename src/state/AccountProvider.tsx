import type { User } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { authReturnUrl, supabase } from '@/backend/supabase';

/**
 * 🔒 Who is signed in. Google only for now (the email code comes later).
 *
 * The session itself is kept by the Supabase client in this browser. We keep
 * only the user here, and expose sign-in and sign-out. No screen sees a token.
 */
type AccountState = {
  /** False until we know whether someone is signed in. */
  ready: boolean;
  /** False when the app has no server connection (no keys, or the Android app for now). */
  available: boolean;
  user: User | null;
  /** The name Google gave us, for the family's member row. Never shown to anyone else. */
  displayName: string;
  /** Leaves the app for Google's sign-in page; Google sends the parent back to /auth-callback. */
  signInWithGoogle(): Promise<void>;
  signOut(): Promise<void>;
};

const AccountContext = createContext<AccountState | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!supabase);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) throw new Error('Sign-in is not available here yet');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: authReturnUrl(), queryParams: { prompt: 'select_account' } },
    });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  const value = useMemo<AccountState>(() => {
    const meta = (user?.user_metadata ?? {}) as { full_name?: string; name?: string };
    const name = (meta.full_name || meta.name || 'Parent').trim().slice(0, 40) || 'Parent';
    return { ready, available: !!supabase, user, displayName: name, signInWithGoogle, signOut };
  }, [ready, user, signInWithGoogle, signOut]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountState {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used inside AccountProvider');
  return ctx;
}
