import { StyleSheet, View } from 'react-native';

import { SpeakerIcon } from '@/components/icons';
import { AppText, Chip, IconButton } from '@/components/ui';
import { Pal, PALS, type PalName } from '@/pals/Pal';
import { colors, onColor, radius } from '@/theme/theme';

/**
 * The daily question card (prototype 2.2). The card takes the colour of the
 * pal hosting the question, and the pal stands on top, feet on the edge.
 */
const PAL_WIDTH = 112;
const PAL_OVERLAP = 104; // how far the pal rises above the card

export function QuestionCard({
  host,
  ageLabel,
  question,
  onReadAloud,
}: {
  host: PalName;
  ageLabel: string;
  question: string;
  onReadAloud?: () => void;
}) {
  const pal = PALS[host];
  const textColor = onColor[pal.colorName];

  return (
    <View style={[styles.card, { backgroundColor: pal.color }]}>
      <View style={styles.palSpot} pointerEvents="none">
        <Pal name={host} width={PAL_WIDTH} />
      </View>
      <View style={styles.chips}>
        <Chip label={`${pal.category} with ${pal.label}`} />
        <Chip label={ageLabel} tone="ink" />
      </View>
      <AppText variant="question" color={textColor} style={styles.question} accessibilityRole="header">
        {question}
      </AppText>
      <View style={styles.readAloudRow}>
        <IconButton
          accessibilityLabel="Read the question aloud"
          onPress={onReadAloud}
          diameter={48}
          backgroundColor={colors.ink}>
          <SpeakerIcon />
        </IconButton>
      </View>
    </View>
  );
}

export const QUESTION_CARD_TOP_SPACE = PAL_OVERLAP;

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  palSpot: {
    position: 'absolute',
    top: -PAL_OVERLAP,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  chips: { flexDirection: 'row', gap: 6 },
  question: { marginTop: 14 },
  readAloudRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
});
