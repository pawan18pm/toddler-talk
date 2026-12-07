import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BackIcon } from '@/components/icons';
import { IconButton } from '@/components/ui';
import { colors, size } from '@/theme/theme';

/**
 * Back button and step dots on the setup screens (prototypes 1.2 and 1.3).
 * Two steps for now: Pick your nudge (the third) arrives with nudges, Later.
 */
export function StepHeader({ step, of, backTo }: { step: number; of: number; backTo: string }) {
  const back = () => (router.canGoBack() ? router.back() : router.replace(backTo as never));
  return (
    <View style={styles.row}>
      <IconButton accessibilityLabel="Back" onPress={back}>
        <BackIcon />
      </IconButton>
      <View style={styles.dots} accessibilityLabel={`Step ${step} of ${of}`}>
        {Array.from({ length: of }, (_, i) => (
          <View key={i} style={[styles.dot, i + 1 === step ? styles.current : styles.other]} />
        ))}
      </View>
      <View style={{ width: size.iconButton }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { height: 8, borderRadius: 4, backgroundColor: colors.ink },
  current: { width: 22 },
  other: { width: 8, opacity: 0.25 },
});
