import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AlertHelp } from '@/components/AlertHelp';
import { BackIcon } from '@/components/icons';
import { NudgePicker } from '@/components/NudgePicker';
import { LoadingScreen, Screen } from '@/components/Screen';
import { AppText, Button, IconButton } from '@/components/ui';
import { notifications } from '@/notifications/notifications';
import { DEFAULT_MOMENTS, DEFAULT_TIME, type Moment } from '@/notifications/nudgeTime';
import type { AlertState } from '@/notifications/types';
import { useFamily } from '@/state/FamilyProvider';
import { colors, radius, space } from '@/theme/theme';

/**
 * S.2 Nudge time (prototype N-05), from the gear on Today. The only part of
 * Settings built for the test (decided 11 Dec): change the time and good
 * moments, turn the nudge off, and see "Nudges are off" with how to turn
 * them on for this phone (story 1.3 AC3, user-flows §7).
 */
export default function NudgeTimeScreen() {
  const { loading, mode, family, saveNudge } = useFamily();
  const saved = family?.nudge;
  const [on, setOn] = useState(saved ? saved.time !== null : true);
  const [time, setTime] = useState(saved?.time ?? DEFAULT_TIME);
  const [moments, setMoments] = useState<Moment[]>(saved?.moments ?? DEFAULT_MOMENTS);
  const [alerts, setAlerts] = useState<AlertState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    notifications.state().then((s) => alive && setAlerts(s));
    return () => {
      alive = false;
    };
  }, []);

  if (loading || alerts === null) return <LoadingScreen />;
  const demo = mode === 'demo';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const save = async () => {
    setBusy(true);
    try {
      // Turning the nudge on asks for alerts straight from the tap (Safari needs that).
      if (on && !demo && alerts === 'off') setAlerts(await notifications.turnOn());
      await saveNudge({ time: on ? time : null, moments });
      back();
    } finally {
      setBusy(false);
    }
  };

  const allow = async () => {
    setBusy(true);
    try {
      setAlerts(await notifications.turnOn());
    } finally {
      setBusy(false);
    }
  };

  const nudgesOff = !on || alerts !== 'on';
  const notBackedUp = !family?.serverFamilyId;

  return (
    <Screen footer={<Button label="Save" onPress={save} disabled={busy} />}>
      <View style={styles.header}>
        <IconButton accessibilityLabel="Back" onPress={back}>
          <BackIcon />
        </IconButton>
      </View>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Daily nudge
      </AppText>
      <AppText variant="body" style={styles.sub}>
        One reminder a day, for every child.
      </AppText>

      <View style={styles.toggleRow}>
        <AppText variant="bodyStrong" style={styles.toggleLabel}>
          Nudge me
        </AppText>
        <Switch
          accessibilityLabel="Nudge me"
          value={on}
          onValueChange={setOn}
          trackColor={{ false: colors.handle, true: colors.ink }}
          thumbColor={colors.white}
          {...({ activeThumbColor: colors.white } as object)}
        />
      </View>

      <View style={styles.picker}>
        <NudgePicker time={time} moments={moments} onTime={setTime} onMoments={setMoments} disabled={!on} />
      </View>

      {demo ? (
        <AppText variant="label" style={styles.note}>
          Nudges are off in the demo.
        </AppText>
      ) : (
        on &&
        nudgesOff && (
          <View style={styles.status}>
            <AppText variant="bodyStrong">Nudges are off on this phone</AppText>
            {alerts === 'off' ? (
              <>
                <AppText variant="body" color={colors.inkSoft}>
                  Allow alerts so the nudge can reach you. Today still has the question whenever you open the app.
                </AppText>
                <Button label="Allow alerts" variant="secondary" onPress={allow} disabled={busy} style={styles.allow} />
              </>
            ) : (
              <AlertHelp state={alerts} />
            )}
          </View>
        )
      )}

      {!demo && on && !nudgesOff && notBackedUp && (
        <AppText variant="label" style={styles.note}>
          Nudges start once your answers are backed up.
        </AppText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row' },
  title: { marginTop: 18, fontSize: 30, lineHeight: 33 },
  sub: { marginTop: space.s, fontSize: 16, lineHeight: 22 },
  toggleRow: {
    marginTop: 18,
    minHeight: 60,
    paddingHorizontal: space.l,
    borderRadius: radius.row,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleLabel: { fontSize: 16 },
  picker: { marginTop: space.m },
  status: { marginTop: space.xl, gap: space.s },
  allow: { marginTop: space.xs, height: 48 },
  note: { marginTop: space.xl },
});
