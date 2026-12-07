import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { StepHeader } from '@/components/StepHeader';
import { AppText, Button } from '@/components/ui';
import { Pal, PALS, type PalName } from '@/pals/Pal';
import { colors, onColor, radius } from '@/theme/theme';

/** 1.2 Meet the pals (prototype F1-02): four pals, four kinds of question. */
const ORDER: PalName[] = ['bloop', 'tri', 'squish', 'arch'];

export default function PalsScreen() {
  return (
    <Screen>
      <StepHeader step={1} of={2} backTo="/welcome" />
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Meet the pals
      </AppText>
      <AppText variant="body" style={styles.sub}>
        Each pal brings its own kind of question.
      </AppText>

      <View style={styles.grid}>
        {ORDER.map((name) => {
          const pal = PALS[name];
          return (
            <View key={name} style={styles.card}>
              <Pal name={name} width={72} />
              <AppText variant="sheetTitle" style={styles.palName}>
                {pal.label}
              </AppText>
              <View style={[styles.chip, { backgroundColor: pal.color }]}>
                <AppText variant="chip" color={onColor[pal.colorName]}>
                  {pal.category}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>

      <Button label="Next" onPress={() => router.push('/add-child')} style={styles.next} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 26, fontSize: 30, lineHeight: 33 },
  sub: { marginTop: 8, fontSize: 16, lineHeight: 22 },
  grid: { marginTop: 22, marginBottom: 24, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
    gap: 8,
  },
  palName: { fontSize: 17, lineHeight: 21 },
  chip: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: radius.pill },
  next: { marginTop: 'auto' },
});
