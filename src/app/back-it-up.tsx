import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { goToOutcome } from '@/backup/goToOutcome';
import { CheckIcon, LockIcon } from '@/components/icons';
import { LoadingScreen, Screen } from '@/components/Screen';
import { AppText, Button } from '@/components/ui';
import { useAccount } from '@/state/AccountProvider';
import { useFamily } from '@/state/FamilyProvider';
import { colors, fonts, radius } from '@/theme/theme';

/**
 * 1.11 Back it up (prototype F1-11). Google only for now: "Continue with email"
 * and "Your partner can join later" are hidden until they exist (X4).
 *
 * 🔒 Consent (DPDP Act, security-checklist §6): before an account is made, the
 * parent ticks that they're the child's parent or guardian and agrees to the
 * privacy note. Continue stays grey until then, and says why. The tick is kept
 * on the phone, and recorded on the server once the family is made.
 */
export default function BackItUpScreen() {
  const { ready, available, user, signInWithGoogle } = useAccount();
  const { loading, mode, family, children, recordConsent, backUp } = useFamily();
  const [agreed, setAgreed] = useState(!!family?.consent);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (loading || !ready) return <LoadingScreen />;
  const name = children[0]?.name ?? 'your child';
  const needsConsent = !family?.consent;
  const canGo = available && mode === 'family' && (agreed || !needsConsent) && !busy;

  const go = async () => {
    setBusy(true);
    setFailed(false);
    try {
      if (needsConsent) await recordConsent();
      // Already signed in (e.g. from the reminder on Today): back up straight away.
      if (user) {
        goToOutcome(await backUp());
        return;
      }
      await signInWithGoogle(); // leaves for Google; comes back to /auth-callback
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  const hint = !available
    ? 'Back-up works on the website for now.'
    : mode === 'demo'
      ? 'The demo family stays on this phone. Leave the demo to back up your own.'
      : needsConsent && !agreed
        ? 'Tick the box above to continue.'
        : failed
          ? 'That didn’t work. Check your connection and try again.'
          : null;

  return (
    <Screen
      top={60}
      footer={
        <>
          {hint && (
            <AppText variant="label" style={styles.hint}>
              {hint}
            </AppText>
          )}
          <Button label={user ? 'Back it up now' : 'Continue with Google'} onPress={go} disabled={!canGo} />
          <Button label="Not now" variant="ghost" onPress={() => router.replace('/')} />
        </>
      }>
      <View style={styles.tile}>
        <LockIcon />
      </View>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Back it up
      </AppText>
      <AppText variant="body" style={styles.sub}>
        Create an account so {name}’s answers are never lost, even if your phone is.
      </AppText>

      <View style={styles.list}>
        <View style={styles.item}>
          <View style={styles.dot}>
            <CheckIcon />
          </View>
          <AppText variant="bodyStrong">Private backup of every clip</AppText>
        </View>
      </View>

      {needsConsent && (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          accessibilityLabel={`I’m ${name}’s parent or guardian, and I agree to the privacy note`}
          onPress={() => setAgreed((v) => !v)}
          style={styles.consent}>
          <View style={[styles.box, agreed && styles.boxOn]}>{agreed && <CheckIcon color={colors.white} />}</View>
          <AppText variant="body" style={styles.consentText}>
            I’m {name}’s parent or guardian, and I agree to the{' '}
            <Link href="/privacy" style={styles.link}>
              privacy note
            </Link>
            .
          </AppText>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: colors.ocean,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: 24, fontSize: 30, lineHeight: 33 },
  sub: { marginTop: 10, fontSize: 17, lineHeight: 25 },
  list: { marginTop: 22, gap: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  consent: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.row,
    padding: 16,
  },
  box: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.ink },
  consentText: { flex: 1, fontSize: 15, lineHeight: 21 },
  link: { fontFamily: fonts.text800, textDecorationLine: 'underline', color: colors.ink },
  hint: { textAlign: 'center' },
});
