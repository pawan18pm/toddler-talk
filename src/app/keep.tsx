import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PlayButton } from '@/components/PlayButton';
import { Screen } from '@/components/Screen';
import { AppText, Button, Chip } from '@/components/ui';
import { Pal, PALS } from '@/pals/Pal';
import { useFamily } from '@/state/FamilyProvider';
import { useRecordFlow } from '@/state/useRecordFlow';
import { colors, fonts, onColor, radius } from '@/theme/theme';

/**
 * 1.9 Keep it? (prototype F1-09). 🔒 Keep saves the clip on this phone only.
 * Redo throws this take away and records again. Words (transcription) come Later.
 */
export default function KeepScreen() {
  const { session, children, answers, pendingTake, keepTake } = useFamily();
  const { record, starting } = useRecordFlow();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  // This screen's own copy of the take, so it stays put while Keep or Redo move on.
  const [take] = useState(pendingTake);

  const child = children.find((c) => c.id === session?.childId);
  if (!session || !child || !take) return <Redirect href="/" />;
  const host = PALS[session.question.pal];

  const keep = async () => {
    setSaving(true);
    setError(false);
    const firstEver = answers.length === 0;
    try {
      await keepTake();
      router.replace(firstEver ? '/saved' : '/');
    } catch {
      setError(true);
      setSaving(false);
    }
  };

  // Recording again throws this take away (only the kept take is saved).
  const redo = () => void record(child, session.question, session.from, true);

  return (
    <Screen>
      <AppText variant="label" style={styles.kicker}>
        Listen back
      </AppText>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Keep it?
      </AppText>

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Pal name={session.question.pal} width={40} />
          <View style={styles.cardHeadText}>
            <AppText variant="small" color={colors.inkSoft} style={styles.meta}>
              {child.name} · just now
            </AppText>
            <AppText variant="label" style={styles.questionSmall}>
              {session.question.askText}
            </AppText>
          </View>
        </View>
        <View style={styles.player}>
          <PlayButton audio={take.audio} mimeType={take.mimeType} durationMs={take.durationMs} color={host.color} iconColor={onColor[host.colorName]} />
        </View>
      </View>

      <AppText variant="label" style={styles.whoseLabel}>
        Whose answer?
      </AppText>
      <View style={styles.whose}>
        <Chip label={`✓ ${child.name}`} tone="ink" />
      </View>

      {error && (
        <AppText variant="label" style={styles.error}>
          This phone couldn’t save it. Check there’s free space, then tap Keep it again.
        </AppText>
      )}

      <View style={styles.actions}>
        <Button label="Redo" variant="secondary" onPress={redo} disabled={saving || starting} style={styles.half} />
        <Button label="Keep it" onPress={keep} disabled={saving} style={styles.half} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 10 },
  title: { marginTop: 2 },
  card: { marginTop: 20, backgroundColor: colors.white, borderRadius: radius.card, padding: 20 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardHeadText: { flex: 1 },
  meta: { fontFamily: fonts.text600, fontSize: 12 },
  questionSmall: { fontFamily: fonts.text800 },
  player: { marginTop: 18 },
  whoseLabel: { marginTop: 16, fontFamily: fonts.text800 },
  whose: { marginTop: 8, flexDirection: 'row' },
  error: { marginTop: 16 },
  actions: { marginTop: 'auto', paddingTop: 24, flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});
