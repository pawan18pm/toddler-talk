import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { goToOutcome } from '@/backup/goToOutcome';
import { OfflineIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { AppText, Button } from '@/components/ui';
import { useFamily } from '@/state/FamilyProvider';
import { colors, space } from '@/theme/theme';

/**
 * 1.17 No connection (prototype F1-17). The answer is safe on this phone
 * whatever happens; "Try again" retries the back-up, "Do it later" goes to Today.
 * Two more cases share this screen: something else went wrong, and this phone's
 * family differs from the account's (nothing is merged until Several children, Later).
 */
export default function OfflineScreen() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const { children, answers, backUp } = useFamily();
  const [busy, setBusy] = useState(false);
  const name = children[0]?.name ?? 'Your child';
  const latest = answers.filter((a) => !a.backedUpAt).at(-1) ?? answers.at(-1);

  const otherFamily = reason === 'other-family';
  const title = otherFamily ? 'This account has another family' : reason === 'error' ? 'That didn’t work' : 'You’re offline';
  const sub = otherFamily
    ? `${name}’s answers stay safe on this phone. This account already holds a different family, so nothing was mixed together.`
    : reason === 'error'
      ? `${name}’s answer is safe on this phone. Try backing it up again in a moment.`
      : `${name}’s answer is safe on this phone. Connect to finish backing it up.`;

  const tryAgain = async () => {
    setBusy(true);
    goToOutcome(await backUp());
    setBusy(false);
  };

  return (
    <Screen
      background={colors.bubblegum}
      top={70}
      sides={space.xxl}
      footer={
        <>
          {!otherFamily && <Button label="Try again" onPress={tryAgain} disabled={busy} />}
          <Button label={otherFamily ? 'Back to Today' : 'Do it later'} variant="ghost" onPress={() => router.replace('/')} />
        </>
      }>
      <View style={styles.icon}>
        <OfflineIcon />
      </View>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="body" style={styles.sub}>
        {sub}
      </AppText>
      {latest && (
        <View style={styles.card}>
          <AppText variant="small" color={colors.inkSoft}>
            Saved on this phone
          </AppText>
          <AppText variant="sheetTitle" style={styles.words}>
            {latest.words ? `“${latest.words}”` : latest.questionText}
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 24 },
  sub: { marginTop: 10, fontSize: 17, lineHeight: 25 },
  card: { marginTop: 24, backgroundColor: colors.white, borderRadius: 24, padding: 18 },
  words: { marginTop: 6, fontSize: 18, lineHeight: 23 },
});
