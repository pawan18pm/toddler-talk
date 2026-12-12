import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LoadingScreen, Screen } from '@/components/Screen';
import { AppText, Button } from '@/components/ui';
import { clockText } from '@/notifications/nudgeTime';
import { Pal, PALS } from '@/pals/Pal';
import { useFamily } from '@/state/FamilyProvider';
import { colors, space } from '@/theme/theme';

/**
 * 1.14 Not right now (prototype F1-14). The question waits on Today, and
 * for tonight's nudge if one is set. Setup carries on.
 */
export default function NotNowScreen() {
  const { loading, children, family, todaysQuestion } = useFamily();
  if (loading) return <LoadingScreen />;
  const child = children[0];
  if (!child) return <Redirect href="/welcome" />;
  const question = todaysQuestion(child);
  const host = PALS[question.pal];
  const nudgeAt = family?.nudge?.time ? clockText(family.nudge.time) : null;

  return (
    <Screen background={colors.bubblegum} top={90} sides={space.xxl} style={styles.center}>
      <Pal name={question.pal} width={150} mood="relaxed" accessibilityLabel={`${host.label}, relaxed`} />
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        No problem
      </AppText>
      <AppText variant="body" style={styles.sub}>
        {nudgeAt ? `${host.label} will keep this one for tonight’s nudge at ${nudgeAt}.` : `${host.label} will keep this one for you on Today.`}
      </AppText>
      <View style={styles.card}>
        <AppText variant="small" color={colors.inkSoft}>
          Waiting on Today
        </AppText>
        <AppText variant="sheetTitle" style={styles.question}>
          {question.askText}
        </AppText>
      </View>
      <Button label="Finish setting up" onPress={() => router.replace('/')} style={styles.button} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  title: { marginTop: 28, textAlign: 'center' },
  sub: { marginTop: 12, fontSize: 17, lineHeight: 25, textAlign: 'center' },
  card: { marginTop: 24, marginBottom: 24, alignSelf: 'stretch', backgroundColor: colors.white, borderRadius: 24, padding: 18 },
  question: { marginTop: 6, fontSize: 18, lineHeight: 23 },
  button: { marginTop: 'auto', alignSelf: 'stretch' },
});
