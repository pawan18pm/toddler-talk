import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BackIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { AppText, IconButton } from '@/components/ui';
import { PRIVACY_NOTE, PRIVACY_NOTE_VERSION } from '@/legal/privacyNote';
import { colors, radius } from '@/theme/theme';

/** 🔒 The privacy note (approved 10 Dec 2026). The consent line on 1.11 links here. */
export default function PrivacyScreen() {
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <Screen background={colors.sunshine}>
      <View style={styles.top}>
        <IconButton accessibilityLabel="Back" onPress={back}>
          <BackIcon />
        </IconButton>
      </View>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Privacy note
      </AppText>
      <AppText variant="body" style={styles.sub}>
        What toddler talk keeps about your family, where, and who can hear it. Version {PRIVACY_NOTE_VERSION}.
      </AppText>
      {PRIVACY_NOTE.map((section) => (
        <View key={section.title} style={styles.card}>
          <AppText variant="sheetTitle" accessibilityRole="header">
            {section.title}
          </AppText>
          {section.lines.map((line) => (
            <AppText key={line} variant="body" style={styles.line}>
              {line}
            </AppText>
          ))}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row' },
  title: { marginTop: 18 },
  sub: { marginTop: 10, fontSize: 16, lineHeight: 23 },
  card: { marginTop: 14, backgroundColor: colors.white, borderRadius: radius.row, padding: 18, gap: 8 },
  line: { fontSize: 15, lineHeight: 22 },
});
