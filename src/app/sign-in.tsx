import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BackIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { AppText, Button, IconButton } from '@/components/ui';
import { Pal } from '@/pals/Pal';
import { useAccount } from '@/state/AccountProvider';
import { colors } from '@/theme/theme';

/**
 * A.1 Welcome back (prototype N-13), from "I already have an account" on 1.1.
 * Google only for now; "Continue with email" and "Joining your partner?" are
 * hidden until they exist (X4). A new account isn't made here: someone with
 * no family yet is sent to the start, where consent is asked.
 */
export default function SignInScreen() {
  const { state } = useLocalSearchParams<{ state?: string }>();
  const { available, signInWithGoogle, signOut } = useAccount();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const noFamily = state === 'no-family';

  const google = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await signInWithGoogle(); // leaves for Google; comes back to /auth-callback
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  const startOver = async () => {
    if (noFamily) await signOut();
    router.replace('/welcome');
  };

  return (
    <Screen
      footer={
        <>
          {(failed || !available) && (
            <AppText variant="label" style={styles.hint}>
              {available ? 'That didn’t work. Check your connection and try again.' : 'Sign-in works on the website for now.'}
            </AppText>
          )}
          {!noFamily && <Button label="Continue with Google" onPress={google} disabled={busy || !available} />}
          <Button label={noFamily ? 'Start from the beginning' : 'New here? Start from the beginning'} variant={noFamily ? 'primary' : 'ghost'} onPress={startOver} />
        </>
      }>
      <View style={styles.top}>
        <IconButton accessibilityLabel="Back" onPress={() => router.replace('/welcome')}>
          <BackIcon />
        </IconButton>
      </View>
      <View style={styles.pals} aria-hidden>
        <Pal name="tri" width={64} />
        <Pal name="bloop" width={64} />
      </View>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        {noFamily ? 'No Little Books yet' : 'Welcome back'}
      </AppText>
      <AppText variant="body" style={styles.sub}>
        {noFamily
          ? 'This account doesn’t have a family yet. Start from the beginning to add your child and save a first answer.'
          : 'Sign in to open your family’s Little Books.'}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row' },
  pals: { marginTop: 20, flexDirection: 'row', gap: 6 },
  title: { marginTop: 18, fontSize: 30, lineHeight: 33, color: colors.ink },
  sub: { marginTop: 10, fontSize: 17, lineHeight: 25 },
  hint: { textAlign: 'center' },
});
