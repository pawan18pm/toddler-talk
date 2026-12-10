import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PlayButton } from '@/components/PlayButton';
import { LoadingScreen, Screen } from '@/components/Screen';
import { AppText, Button } from '@/components/ui';
import { Pal, PALS } from '@/pals/Pal';
import { QUESTIONS_BY_ID } from '@/questions/bank';
import { useFamily } from '@/state/FamilyProvider';
import { answerClip } from '@/storage/types';
import { colors, onColor } from '@/theme/theme';

/**
 * 1.10 First answer saved (prototype F1-10): the magic moment.
 * "Keep it safe" leads to 1.11 Back it up (Google sign-in, Day 3).
 */
export default function SavedScreen() {
  const { loading, children, answers } = useFamily();
  if (loading) return <LoadingScreen />;
  const answer = answers[answers.length - 1];
  const child = children.find((c) => c.id === answer?.childId);
  if (!answer || !child) return <Redirect href="/" />;

  const pal = QUESTIONS_BY_ID[answer.questionId]?.pal ?? child.pal;
  const host = PALS[pal];
  const clip = answerClip(answer);

  return (
    <Screen background={colors.leaf} top={60} style={styles.center}>
      <Pal name={pal} width={150} mood="cheering" accessibilityLabel={`${host.label} cheering`} />
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        {child.name}’s Little Book has begun
      </AppText>
      <AppText variant="body" style={styles.sub}>
        {child.name}’s first answer is saved on this phone. Save it to your account so it’s never lost.
      </AppText>

      <View style={styles.card}>
        <AppText variant="small" color={colors.inkSoft}>
          Day 1 · {host.category}
        </AppText>
        <AppText variant="sheetTitle" style={styles.question}>
          {answer.questionText}
        </AppText>
        <View style={styles.player}>
          {clip && <PlayButton source={clip} durationMs={answer.durationMs} color={host.color} iconColor={onColor[host.colorName]} />}
        </View>
      </View>

      <Button label="Keep it safe" onPress={() => router.replace('/back-it-up')} style={styles.button} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  title: { marginTop: 22, textAlign: 'center' },
  sub: { marginTop: 10, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  card: { marginTop: 26, marginBottom: 24, alignSelf: 'stretch', backgroundColor: colors.white, borderRadius: 24, padding: 18 },
  question: { marginTop: 6, fontSize: 18, lineHeight: 23 },
  player: { marginTop: 14 },
  button: { marginTop: 'auto', alignSelf: 'stretch' },
});
