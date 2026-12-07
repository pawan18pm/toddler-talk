import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BloopFace, GearIcon, MicIcon, SwapIcon } from '@/components/icons';
import { QUESTION_CARD_TOP_SPACE, QuestionCard } from '@/components/QuestionCard';
import { AppText, Button, IconButton } from '@/components/ui';
import { colors, radius, size, space } from '@/theme/theme';

/**
 * Today (prototype 2.2). Slice 0 shows sample data only, to prove the design
 * system on Android and web. Real questions arrive in Slice 2.
 */
const SAMPLE = {
  childName: 'Maya',
  childInitial: 'M',
  childColor: colors.tangerine, // Maya's pal is Tri
  dayLine: 'Wednesday · day 12',
  host: 'tri' as const,
  ageLabel: 'Age 3',
  question: 'What colour is a happy day?',
  tip: '“Why that colour?”',
};

export default function TodayScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 18 }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="wordmark">toddler talk</AppText>
          <View style={styles.headerRight}>
            <IconButton accessibilityLabel="Settings">
              <GearIcon />
            </IconButton>
            <IconButton accessibilityLabel={`Asking ${SAMPLE.childName}. Switch child`} backgroundColor={SAMPLE.childColor}>
              <AppText variant="wordmark" style={styles.avatarLetter}>
                {SAMPLE.childInitial}
              </AppText>
            </IconButton>
          </View>
        </View>

        <AppText variant="label" style={styles.dayLine}>
          {SAMPLE.dayLine}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          Today, ask {SAMPLE.childName}
        </AppText>

        <View style={{ marginTop: QUESTION_CARD_TOP_SPACE }}>
          <QuestionCard host={SAMPLE.host} ageLabel={SAMPLE.ageLabel} question={SAMPLE.question} />
        </View>

        <View style={styles.tip}>
          <BloopFace />
          <AppText variant="body" style={styles.tipText}>
            <AppText variant="bodyStrong">Then try: </AppText>
            {SAMPLE.tip}
          </AppText>
        </View>

        <View style={styles.actions}>
          <Button label={`Save ${SAMPLE.childName}’s answer`} icon={<MicIcon />} style={styles.save} />
          <IconButton accessibilityLabel="Swap question" diameter={size.button} outlined>
            <SwapIcon />
          </IconButton>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sunshine },
  // Leave room at the bottom for the floating tab bar.
  content: { paddingHorizontal: space.screenX, paddingBottom: size.tabBar + 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerRight: { flexDirection: 'row', gap: space.s },
  avatarLetter: { fontSize: 16 },
  dayLine: { marginTop: 16 },
  tip: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.row,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  tipText: { flex: 1 },
  actions: { marginTop: 14, flexDirection: 'row', gap: 10 },
  save: { flex: 1 },
});
