import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ChildAvatar } from '@/components/ChildAvatar';
import { MicIcon } from '@/components/icons';
import { QuestionCard, questionCardTopSpace } from '@/components/QuestionCard';
import { LoadingScreen, Screen } from '@/components/Screen';
import { AppText, Button } from '@/components/ui';
import { useShortScreen } from '@/components/useShortScreen';
import { ageLabel } from '@/questions/pick';
import { speak } from '@/speech/speech';
import { useFamily } from '@/state/FamilyProvider';
import { useRecordFlow } from '@/state/useRecordFlow';
import { colors, radius } from '@/theme/theme';

/** 1.6 First question (prototype F1-06): let's try one now. */
export default function FirstQuestionScreen() {
  const { loading, children, todaysQuestion } = useFamily();
  const { record, starting } = useRecordFlow();
  // Smaller card on short phones, so the screen fits without scrolling.
  const short = useShortScreen();

  if (loading) return <LoadingScreen />;
  const child = children[0];
  if (!child) return <Redirect href="/welcome" />;
  const question = todaysQuestion(child);

  return (
    <Screen
      footer={
        <>
          <Button
            label={`Record ${child.name}’s answer`}
            icon={<MicIcon />}
            disabled={starting}
            onPress={() => record(child, question, 'first-question')}
          />
          <Button label="Not right now" variant="ghost" onPress={() => router.push('/not-now')} />
        </>
      }>
      <View style={styles.header}>
        <AppText variant="wordmark">toddler talk</AppText>
        <ChildAvatar child={child} label={`Asking ${child.name}`} />
      </View>
      <AppText variant="label" style={[styles.kicker, short && styles.kickerShort]}>
        Your first one
      </AppText>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Let’s try one now
      </AppText>

      <View style={{ marginTop: questionCardTopSpace(short) }}>
        <QuestionCard
          host={question.pal}
          ageLabel={ageLabel(question.ageYears)}
          question={question.askText}
          onReadAloud={() => speak(question.askText)}
          compact={short}
        />
      </View>

      <View style={styles.tip}>
        <AppText variant="body">
          <AppText variant="bodyStrong">Tip: </AppText>
          Ask it your way. Then press record while {child.name} answers.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { marginTop: 16 },
  kickerShort: { marginTop: 8 },
  title: { marginTop: 2 },
  tip: {
    marginTop: 12,
    backgroundColor: colors.white,
    borderRadius: radius.row,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
});
