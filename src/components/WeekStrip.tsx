import { StyleSheet, View } from 'react-native';

import { PalShape } from '@/components/PalShape';
import { AppText } from '@/components/ui';
import { dateKey, now } from '@/lib/now';
import type { PalName } from '@/pals/Pal';
import { colors, fonts, radius } from '@/theme/theme';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Monday to Sunday of the week that holds `on`, as date keys. */
export function weekKeys(on: Date): string[] {
  const mondayOffset = (on.getDay() + 6) % 7;
  return LETTERS.map((_, i) => dateKey(new Date(on.getFullYear(), on.getMonth(), on.getDate() - mondayOffset + i)));
}

/**
 * This week at a glance (design system "Week strip"): a day with an answer
 * shows that day's pal shape; empty days are dashed circles, never red.
 * No streaks and no counts.
 */
export function WeekStrip({ title, palByDay }: { title: string; palByDay: Record<string, PalName> }) {
  const days = weekKeys(now());
  return (
    <View style={styles.card} accessibilityLabel={`${title}: ${days.filter((d) => palByDay[d]).length} days with an answer`}>
      <AppText variant="small" style={styles.title}>
        {title}
      </AppText>
      <View style={styles.row}>
        {days.map((d, i) => {
          const pal = palByDay[d];
          return (
            <View key={d} style={styles.day}>
              {pal ? <PalShape pal={pal} /> : <View style={styles.empty} />}
              <AppText variant="small" color={pal ? colors.ink : colors.inkSoft} style={[styles.letter, pal && styles.letterOn]}>
                {LETTERS[i]}
              </AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.row, paddingVertical: 14, paddingHorizontal: 16 },
  title: { fontFamily: fonts.text800 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  day: { flex: 1, alignItems: 'center', gap: 4 },
  empty: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.muted },
  letter: { fontSize: 11, lineHeight: 14 },
  letterOn: { fontFamily: fonts.text800 },
});
