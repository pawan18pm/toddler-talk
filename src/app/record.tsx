import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDuration } from '@/components/PlayButton';
import { AppText } from '@/components/ui';
import { Pal, PALS } from '@/pals/Pal';
import { useFamily } from '@/state/FamilyProvider';
import { colors, fonts, onColor, radius, space } from '@/theme/theme';

/**
 * 1.8 Record the chat (prototype F1-08). One clip holds both voices.
 * Up to 2 minutes, with a gentle note at 1:45 (decision 7).
 */
const CAP_MS = 120_000;
const WARN_MS = 105_000;

export default function RecordScreen() {
  const { session, children, pendingTake, stopRecording, cancelRecording } = useFamily();
  const insets = useSafeAreaInsets();
  const [elapsed, setElapsed] = useState(0);
  const stopping = useRef(false);

  const child = children.find((c) => c.id === session?.childId);

  // Tick the timer; stop by itself at 2 minutes.
  useEffect(() => {
    if (!session) return;
    const id = setInterval(() => {
      const ms = Date.now() - session.startedAt;
      setElapsed(ms);
      if (ms >= CAP_MS && !stopping.current) {
        stopping.current = true;
        void stopRecording().then(() => router.replace('/keep'));
      }
    }, 250);
    return () => clearInterval(id);
  }, [session, stopRecording]);

  // Screen locked or app switched mid-recording: the take was kept, go to Keep it?
  useEffect(() => {
    if (pendingTake && !stopping.current) {
      stopping.current = true;
      router.replace('/keep');
    }
  }, [pendingTake]);

  if (!session || !child) return <Redirect href="/" />;

  const host = PALS[session.question.pal];
  const background = host.color;
  const text = onColor[host.colorName];
  const nearlyDone = elapsed >= WARN_MS;

  const stop = async () => {
    if (stopping.current) return;
    stopping.current = true;
    await stopRecording();
    router.replace('/keep');
  };

  const cancel = () => {
    stopping.current = true;
    cancelRecording();
    router.replace(session.from === 'today' ? '/' : '/first-question');
  };

  return (
    <View style={[styles.screen, { backgroundColor: background, paddingTop: insets.top + 18, paddingBottom: insets.bottom + 36 }]}>
      {/* The timer sits on the Sunshine circle, so it stays Ink on every pal colour. */}
      <View style={styles.sun} aria-hidden />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={cancel} style={styles.cancel}>
          <AppText variant="button">Cancel</AppText>
        </Pressable>
        <View style={styles.badge}>
          <View style={[styles.badgeDot, { backgroundColor: background }]} />
          <AppText variant="label" color={colors.white} style={styles.badgeText}>
            Recording {child.name}
          </AppText>
        </View>
      </View>

      <AppText variant="sheetTitle" color={text} style={styles.question}>
        {session.question.askText}
      </AppText>

      <View style={styles.pal}>
        <Pal name={session.question.pal} width={180} mood="listening" accessibilityLabel={`${host.label} is listening`} />
      </View>

      <AppText variant="title" style={styles.timer}>
        {formatDuration(elapsed)}
      </AppText>
      <AppText variant="body" color={text} style={styles.status}>
        {nearlyDone ? `${Math.max(0, Math.ceil((CAP_MS - elapsed) / 1000))} seconds left` : `${host.label} is listening…`}
      </AppText>

      <View style={styles.bottom}>
        <Pressable accessibilityRole="button" accessibilityLabel="Stop" onPress={stop} style={styles.stop}>
          <View style={[styles.stopSquare, { backgroundColor: background }]} />
        </Pressable>
        <AppText variant="button" color={text}>
          Tap when {child.name}’s done
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', paddingHorizontal: space.screenX, overflow: 'hidden' },
  sun: {
    position: 'absolute',
    top: 196,
    alignSelf: 'center',
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: colors.sunshine,
  },
  header: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cancel: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    justifyContent: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
  },
  badgeDot: { width: 10, height: 10, borderRadius: 5 },
  badgeText: { fontFamily: fonts.text800 },
  question: { marginTop: 28, textAlign: 'center', fontFamily: fonts.display700, fontSize: 20, lineHeight: 24 },
  pal: { marginTop: 52 },
  timer: { marginTop: 40, fontSize: 56, lineHeight: 58, letterSpacing: -1.7 },
  status: { marginTop: 8, fontFamily: fonts.text700, fontSize: 16 },
  bottom: { marginTop: 'auto', alignItems: 'center', gap: 10 },
  stop: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopSquare: { width: 30, height: 30, borderRadius: 8 },
});
