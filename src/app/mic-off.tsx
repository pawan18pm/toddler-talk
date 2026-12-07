import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { MicOffIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { AppText, Button } from '@/components/ui';
import { micHelp } from '@/recording/recorder';
import { useFamily } from '@/state/FamilyProvider';
import { useRecordFlow } from '@/state/useRecordFlow';
import { colors, fonts, space } from '@/theme/theme';

/**
 * 1.16 Mic is off (prototype F1-16). A website can't open the phone's
 * settings, so "Open Settings" becomes "Try again", with steps for this browser.
 */
export default function MicOffScreen() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const { session, children } = useFamily();
  const { record, starting } = useRecordFlow();
  const child = children.find((c) => c.id === session?.childId) ?? children[0];
  const name = child?.name ?? 'your child';

  const unsupported = reason === 'unsupported';
  const noMic = reason === 'no-mic';
  const steps = unsupported
    ? ['Open this link in Chrome on Android, or Safari on iPhone', 'Tap Record again']
    : noMic
      ? ['Check a microphone is connected', 'Come back and tap Try again']
      : micHelp().steps;

  const tryAgain = () => {
    if (session && child) void record(child, session.question, session.from, true);
    else router.replace('/');
  };

  return (
    <Screen background={colors.bubblegum} top={70} sides={space.xxl}>
      <View style={styles.icon}>
        <MicOffIcon />
      </View>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        {unsupported ? 'This browser can’t record' : 'The mic is off'}
      </AppText>
      <AppText variant="body" style={styles.sub}>
        To save {name}’s answer, let toddler talk use the microphone.
      </AppText>
      <View style={styles.steps}>
        {steps.map((s, i) => (
          <AppText key={s} variant="body" style={styles.step}>
            {i + 1}. {s}
          </AppText>
        ))}
      </View>
      <AppText variant="label" style={styles.note}>
        You can still see today’s question without the mic.
      </AppText>
      <View style={styles.actions}>
        {!unsupported && <Button label="Try again" onPress={tryAgain} disabled={starting} />}
        <Button label="Not now" variant="ghost" onPress={() => router.replace('/')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: 24 },
  sub: { marginTop: 10, fontSize: 17, lineHeight: 25 },
  steps: { marginTop: 24, padding: 18, backgroundColor: colors.white, borderRadius: 24, gap: 10 },
  step: { fontFamily: fonts.text700 },
  note: { marginTop: 14 },
  actions: { marginTop: 'auto', paddingTop: 24, gap: 8 },
});
