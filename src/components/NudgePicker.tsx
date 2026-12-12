import { Pressable, StyleSheet, View } from 'react-native';

import { clockParts, MOMENTS, stepTime, toggleMoment, type Moment } from '@/notifications/nudgeTime';
import { colors, fonts, radius, size, space, type } from '@/theme/theme';

import { AppText } from './ui';

/**
 * The nudge time stepper and the "Good moments to ask" chips, shared by
 * 1.4 Pick your nudge (F1-04) and S.2 Nudge time (N-05).
 */
export function NudgePicker({
  time,
  moments,
  onTime,
  onMoments,
  disabled = false,
}: {
  time: string;
  moments: Moment[];
  onTime(time: string): void;
  onMoments(moments: Moment[]): void;
  disabled?: boolean;
}) {
  const { clock, ampm } = clockParts(time);
  return (
    <View style={disabled && styles.dim} pointerEvents={disabled ? 'none' : 'auto'}>
      <View style={styles.timeCard}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Earlier"
          disabled={disabled}
          onPress={() => onTime(stepTime(time, -1))}
          style={({ pressed }) => [styles.step, pressed && styles.pressed]}>
          <AppText style={styles.stepText}>−</AppText>
        </Pressable>
        <View style={styles.center} accessibilityLabel={`Nudge at ${clock} ${ampm}, every day`}>
          <AppText style={styles.clock}>
            {clock}
            <AppText style={styles.ampm}> {ampm}</AppText>
          </AppText>
          <AppText variant="small" color={colors.inkSoft}>
            Every day
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Later"
          disabled={disabled}
          onPress={() => onTime(stepTime(time, 1))}
          style={({ pressed }) => [styles.step, pressed && styles.pressed]}>
          <AppText style={styles.stepText}>+</AppText>
        </Pressable>
      </View>

      <AppText variant="label" style={styles.momentsLabel}>
        Good moments to ask
      </AppText>
      <View style={styles.chips}>
        {MOMENTS.map((m) => {
          const on = moments.includes(m.id);
          return (
            <Pressable
              key={m.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled }}
              disabled={disabled}
              onPress={() => onMoments(toggleMoment(moments, m.id))}
              style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}>
              <AppText style={[styles.chipText, on && styles.chipTextOn]}>{m.label}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  timeCard: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    padding: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  step: {
    width: size.buttonSmall,
    height: size.buttonSmall,
    borderRadius: size.buttonSmall / 2,
    backgroundColor: colors.sunshine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontFamily: fonts.text800, fontSize: 24, lineHeight: 28 },
  center: { alignItems: 'center' },
  clock: { fontFamily: fonts.display800, fontSize: 40, lineHeight: 48, letterSpacing: -1.2 },
  ampm: { fontFamily: fonts.display800, fontSize: 20, letterSpacing: -0.6 },
  momentsLabel: { marginTop: space.xl, fontFamily: fonts.text800 },
  chips: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  chip: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.ink },
  chipText: { ...type.button, fontFamily: fonts.text700, fontSize: 15 },
  chipTextOn: { fontFamily: fonts.text800, color: colors.white },
  pressed: { opacity: 0.75 },
  dim: { opacity: 0.4 },
});
