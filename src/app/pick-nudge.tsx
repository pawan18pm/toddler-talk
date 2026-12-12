import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AlertHelp } from '@/components/AlertHelp';
import { NudgePicker } from '@/components/NudgePicker';
import { LoadingScreen, Screen } from '@/components/Screen';
import { StepHeader } from '@/components/StepHeader';
import { AppText, Button } from '@/components/ui';
import { notifications } from '@/notifications/notifications';
import { DEFAULT_MOMENTS, DEFAULT_TIME, type Moment } from '@/notifications/nudgeTime';
import { useFamily } from '@/state/FamilyProvider';
import { space } from '@/theme/theme';

/**
 * 1.4 Pick your nudge (prototype F1-04), then 1.5 Allow alerts (F1-05),
 * which is the browser's own prompt, asked from the Remind me tap.
 *
 * Refusing alerts or tapping Skip for now never blocks setup (decision 32).
 * The nudge is saved on the phone; the server gets it at back-up, and only
 * then can the nudge arrive.
 */
export default function PickNudgeScreen() {
  const { loading, children } = useFamily();
  // The form starts from any nudge already saved, so it waits until the family has loaded.
  if (loading) return <LoadingScreen />;
  if (children.length === 0) return <Redirect href="/welcome" />;
  return <PickNudgeForm />;
}

function PickNudgeForm() {
  const { family, saveNudge } = useFamily();
  const [time, setTime] = useState(family?.nudge?.time ?? DEFAULT_TIME);
  const [moments, setMoments] = useState<Moment[]>(family?.nudge?.moments ?? DEFAULT_MOMENTS);
  const [busy, setBusy] = useState(false);
  const [homeScreenTip, setHomeScreenTip] = useState(false);

  const next = () => router.replace('/first-question');

  const remindMe = async () => {
    setBusy(true);
    try {
      // Asked first, straight from the tap: Safari only shows its prompt then.
      const result = await notifications.turnOn();
      await saveNudge({ time, moments });
      if (result === 'needs-home-screen') {
        setHomeScreenTip(true);
        return;
      }
      next();
    } finally {
      setBusy(false);
    }
  };

  const skip = async () => {
    await saveNudge({ time: null, moments });
    next();
  };

  if (homeScreenTip) {
    return (
      <Screen footer={<Button label="Got it" onPress={next} />}>
        <StepHeader step={3} of={3} backTo="/add-child" />
        <AppText variant="title" accessibilityRole="header" style={styles.title}>
          Your nudge is set
        </AppText>
        <AppText variant="body" style={styles.sub}>
          One more step on iPhone, whenever you’re ready.
        </AppText>
        <View style={styles.tip}>
          <AlertHelp state="needs-home-screen" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Remind me" onPress={remindMe} disabled={busy} />
          <Button label="Skip for now" variant="ghost" onPress={skip} disabled={busy} />
        </>
      }>
      <StepHeader step={3} of={3} backTo="/add-child" />
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Pick your nudge
      </AppText>
      <AppText variant="body" style={styles.sub}>
        One gentle reminder a day, when you’re usually together.
      </AppText>
      <View style={styles.picker}>
        <NudgePicker time={time} moments={moments} onTime={setTime} onMoments={setMoments} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 26, fontSize: 30, lineHeight: 33 },
  sub: { marginTop: space.s, fontSize: 16, lineHeight: 22 },
  picker: { marginTop: 22 },
  tip: { marginTop: 22 },
});
