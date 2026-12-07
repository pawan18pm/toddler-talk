import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { colors, space } from '@/theme/theme';

/** Questions tab. Placeholder until Slice 6 (prototypes Q.1–Q.3). */
export default function QuestionsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 18 }]}>
      <AppText variant="wordmark">toddler talk</AppText>
      <AppText variant="title" style={styles.title} accessibilityRole="header">
        Questions
      </AppText>
      <AppText variant="body">Browse and star questions. Coming in Slice 6.</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sunshine, paddingHorizontal: space.screenX },
  title: { marginTop: 40, marginBottom: 8 },
});
