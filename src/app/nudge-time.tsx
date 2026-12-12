import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AlertHelp } from '@/components/AlertHelp';
import { BackIcon } from '@/components/icons';
import { NudgePicker } from '@/components/NudgePicker';
import { LoadingScreen, Screen } from '@/components/Screen';
import { AppText, Button, IconButton } from '@/components/ui';
import { notifications } from '@/notifications/notifications';
import { clockText, DEFAULT_MOMENTS, DEFAULT_TIME, type Moment } from '@/notifications/nudgeTime';
import type { AlertState } from '@/notifications/types';
import { useFamily, type NudgeSendResult } from '@/state/FamilyProvider';
import { colors, radius, space } from '@/theme/theme';

/**
 * S.2 Nudge time (prototype N-05), from the gear on Today. The only part of
 * Settings built for the test (decided 11 Dec): change the time and good
 * moments, turn the nudge off, and see "Nudges are off" with how to turn
 * them on for this phone (story 1.3 AC3, user-flows §7).
 *
 * Save stays on the page and says plainly whether the nudge reached the
 * account (fixed 12 Dec: it used to go back to Today even when alerts hadn't
 * turned on, so a parent couldn't tell nothing was set).
 */
export default function NudgeTimeScreen() {
  const { loading } = useFamily();
  // The form starts from the saved nudge, so it waits until the family has loaded.
  if (loading) return <LoadingScreen />;
  return <NudgeTimeForm />;
}

function NudgeTimeForm() {
  const { mode, family, saveNudge, sendNudge } = useFamily();
  const saved = family?.nudge;
  const [on, setOn] = useState(saved ? saved.time !== null : true);
  const [time, setTime] = useState(saved?.time ?? DEFAULT_TIME);
  const [moments, setMoments] = useState<Moment[]>(saved?.moments ?? DEFAULT_MOMENTS);
  const [alerts, setAlerts] = useState<AlertState | null>(null);
  const [busy, setBusy] = useState(false);
  /** What happened on the last Save. null = not saved yet (or changed since). */
  const [result, setResult] = useState<NudgeSendResult | 'alerts-off' | null>(null);
  /** Why the last Save didn't reach the account, in a few plain words (for the tester to send us). */
  const [detail, setDetail] = useState<string | undefined>();

  useEffect(() => {
    let alive = true;
    notifications.state().then((s) => alive && setAlerts(s));
    return () => {
      alive = false;
    };
  }, []);

  if (alerts === null) return <LoadingScreen />;
  const demo = mode === 'demo';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const save = async () => {
    setBusy(true);
    setResult(null);
    try {
      // Turning the nudge on asks for alerts straight from the tap (Safari needs that).
      let nowAlerts = alerts;
      if (on && !demo && alerts === 'off') {
        nowAlerts = await notifications.turnOn();
        setAlerts(nowAlerts);
      }
      const nudge = { time: on ? time : null, moments };
      await saveNudge(nudge);
      if (demo) return back();
      const { result: sent, detail: why } = await sendNudge(nudge);
      setDetail(why);
      // Turning the nudge off only needs the server to know.
      if (!on) return sent === 'saved' || sent === 'not-backed-up' ? back() : setResult(sent);
      setResult(sent === 'saved' && nowAlerts !== 'on' ? 'alerts-off' : sent);
    } finally {
      setBusy(false);
    }
  };

  const allow = async () => {
    setBusy(true);
    try {
      const s = await notifications.turnOn();
      setAlerts(s);
      if (s === 'on' && family?.serverFamilyId) {
        const r = await sendNudge({ time: on ? time : null, moments });
        setDetail(r.detail);
        setResult(r.result);
      }
    } finally {
      setBusy(false);
    }
  };

  const changed = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setResult(null);
  };

  const nudgesOff = !on || alerts !== 'on';
  const notBackedUp = !family?.serverFamilyId;

  return (
    <Screen
      footer={
        result === 'saved' ? (
          <Button label="Done" onPress={back} />
        ) : (
          <Button label={busy ? 'Saving…' : 'Save'} onPress={save} disabled={busy} />
        )
      }>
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
          onValueChange={changed(setOn)}
          trackColor={{ false: colors.handle, true: colors.ink }}
          thumbColor={colors.white}
          {...({ activeThumbColor: colors.white } as object)}
        />
      </View>

      <View style={styles.picker}>
        <NudgePicker time={time} moments={moments} onTime={changed(setTime)} onMoments={changed(setMoments)} disabled={!on} />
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

      {!demo && result !== null && <SaveResult result={result} at={clockText(time)} detail={detail} />}

      {!demo && result === null && on && !nudgesOff && notBackedUp && (
        <AppText variant="label" style={styles.note}>
          Nudges start once your answers are backed up.
        </AppText>
      )}
    </Screen>
  );
}

/** One calm line after Save, so the parent knows whether the nudge is really set. */
function SaveResult({ result, at, detail }: { result: NudgeSendResult | 'alerts-off'; at: string; detail?: string }) {
  const lines: Record<typeof result, { title: string; body: string; backUp?: boolean }> = {
    saved: { title: `✓ Your nudge is set for ${at}`, body: 'One a day, on this phone. It can come up to 15 minutes after the time.' },
    'alerts-off': { title: 'Saved, but alerts are off on this phone', body: 'Allow alerts above so the nudge can reach you.' },
    'not-backed-up': {
      title: 'Saved on this phone',
      body: 'Nudges start once your answers are backed up to your account.',
      backUp: true,
    },
    offline: { title: 'Saved on this phone', body: 'You’re offline. Tap Save again when you’re connected.' },
    error: { title: 'Saved on this phone, not on your account yet', body: 'Tap Save to try again.' },
    demo: { title: '', body: '' },
  };
  const line = lines[result];
  if (!line.title) return null;
  return (
    <View style={styles.result} accessibilityLiveRegion="polite">
      <AppText variant="bodyStrong">{line.title}</AppText>
      <AppText variant="body" color={colors.inkSoft}>
        {line.body}
      </AppText>
      {result === 'error' && detail && (
        <AppText variant="small" color={colors.inkSoft}>
          Details: {detail}
        </AppText>
      )}
      {line.backUp && <Button label="Back it up" variant="secondary" onPress={() => router.push('/back-it-up')} style={styles.allow} />}
    </View>
  );
}

const styles = StyleSheet.create({
  result: { marginTop: space.xl, backgroundColor: colors.white, borderRadius: radius.row, padding: space.l, gap: 6 },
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
