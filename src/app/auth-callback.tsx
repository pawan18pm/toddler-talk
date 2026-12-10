import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { goToOutcome } from '@/backup/goToOutcome';
import { Screen } from '@/components/Screen';
import { AppText } from '@/components/ui';
import { Pal } from '@/pals/Pal';
import { useAccount } from '@/state/AccountProvider';
import { useFamily } from '@/state/FamilyProvider';
import { colors } from '@/theme/theme';

/**
 * 🔒 Google sends the parent back here. The Supabase client swaps the one-time
 * code in the address for a session by itself; this screen waits for that,
 * then links the family and backs up. If the parent cancelled at Google, it
 * goes back to where they started, with nothing changed.
 */
export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ error?: string; code?: string }>();
  const { ready, user } = useAccount();
  const { loading, backUp } = useFamily();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    if (params.error) {
      started.current = true;
      router.replace('/back-it-up');
      return;
    }
    if (!ready || loading) return;
    if (!user) {
      // The code is still being swapped: wait, but not forever.
      const t = setTimeout(() => {
        if (!started.current) {
          started.current = true;
          router.replace({ pathname: '/offline', params: { reason: 'error' } });
        }
      }, 15_000);
      return () => clearTimeout(t);
    }
    started.current = true;
    void backUp().then(goToOutcome);
  }, [params.error, ready, loading, user, backUp]);

  return (
    <Screen background={colors.sunshine} top={120} style={styles.center}>
      <Pal name="bloop" width={120} mood="listening" accessibilityLabel="Bloop listening" />
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Keeping it safe…
      </AppText>
      <AppText variant="body" style={styles.sub}>
        Saving your answers to your account. This takes a few seconds.
      </AppText>
      <ActivityIndicator color={colors.ink} style={styles.spinner} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  title: { marginTop: 24, textAlign: 'center' },
  sub: { marginTop: 10, fontSize: 16, lineHeight: 23, textAlign: 'center' },
  spinner: { marginTop: 24 },
});
