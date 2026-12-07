import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { colors, space } from '@/theme/theme';

/** Little Book tab. Placeholder until Slice 3 (prototypes 5.1–5.11). */
export default function BookScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 18 }]}>
      <AppText variant="wordmark" color={colors.white}>
        toddler talk
      </AppText>
      <AppText variant="title" color={colors.white} style={styles.title} accessibilityRole="header">
        Maya’s Little Book
      </AppText>
      <AppText variant="body" color={colors.white}>
        Every answer will collect here. Coming in Slice 3.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ocean, paddingHorizontal: space.screenX },
  title: { marginTop: 40, marginBottom: 8 },
});
