import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { waitingForWords } from '@/backup/sync';
import { BackIcon, HeartIcon } from '@/components/icons';
import { PlayButton } from '@/components/PlayButton';
import { LoadingScreen, Screen } from '@/components/Screen';
import { AppText, Button, IconButton } from '@/components/ui';
import { hostPal, longDay } from '@/lib/memories';
import { Pal, PALS } from '@/pals/Pal';
import { ageLabel } from '@/questions/pick';
import { useFamily } from '@/state/FamilyProvider';
import { answerClip, type Answer } from '@/storage/types';
import { colors, fonts, radius } from '@/theme/theme';

/**
 * 5.2 Play a memory (prototype F5-02): words, question, date, age and pal,
 * a big play button, the favourite heart, and Edit words (T.1).
 * Share arrives later, so it isn't shown yet (X4: no dead buttons).
 *
 * The words come from transcription after back-up, so until then the card
 * says where they are, calmly (no error colours).
 */
export default function MemoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { loading, mode, children, answers, toggleFavourite } = useFamily();
  if (loading) return <LoadingScreen />;

  // Back always lands on the Book, even when this page was opened straight from a link.
  const back = () => router.navigate('/book');

  const answer = answers.find((a) => a.id === id);
  const child = children.find((c) => c.id === answer?.childId);
  if (!answer || !child) {
    return (
      <Screen>
        <AppText variant="title" accessibilityRole="header" style={styles.missingTitle}>
          This memory isn’t on this phone
        </AppText>
        <AppText variant="body" style={styles.missingText}>
          It may be on another phone, or in the demo you left.
        </AppText>
        <Button label="Back to the Little Book" onPress={() => router.replace('/book')} style={styles.missingButton} />
      </Screen>
    );
  }

  const pal = hostPal(answer, child);
  const host = PALS[pal];
  const clip = answerClip(answer);
  const age = ageLabel(answer.ageYears).replace('Age', 'age');

  return (
    <Screen
      footer={
        // The demo lives in memory only, so its words can't be edited.
        mode === 'family' ? (
          <Button
            label="Edit words"
            variant="secondary"
            onPress={() => router.push({ pathname: '/memory/[id]/edit', params: { id: answer.id } })}
          />
        ) : undefined
      }>
      <View style={styles.top}>
        <IconButton accessibilityLabel="Back to Little Book" onPress={back}>
          <BackIcon />
        </IconButton>
        <IconButton
          accessibilityLabel={answer.favourite ? 'Favourite. Tap to remove' : 'Add to favourites'}
          onPress={() => void toggleFavourite(answer.id)}>
          <HeartIcon on={answer.favourite} />
        </IconButton>
      </View>

      <View style={styles.pal}>
        <Pal name={pal} width={96} />
      </View>

      <View style={styles.card}>
        <AppText variant="small" color={colors.inkSoft}>
          {longDay(answer.dateKey)} · {child.name}, {age} · {host.category}
        </AppText>
        <AppText variant="label" style={styles.question}>
          {answer.questionText}
        </AppText>
        {answer.words ? (
          <AppText variant="answer" style={styles.words}>
            “{answer.words}”
          </AppText>
        ) : (
          <AppText variant="body" color={colors.inkSoft} style={styles.noWords}>
            {wordsNote(answer, child.name)}
          </AppText>
        )}
        {clip && (
          <View style={styles.player}>
            <PlayButton source={clip} durationMs={answer.durationMs} color={host.color} size="large" />
          </View>
        )}
      </View>
    </Screen>
  );
}

/** What the card says while there are no words to show. */
function wordsNote(answer: Answer, name: string): string {
  if (answer.words === '') return `No words caught this time. Tap play to hear ${name}.`;
  if (!answer.backedUpAt) return `${name}’s words will show here once this answer is backed up.`;
  if (answer.wordsStatus === 'failed' && !waitingForWords(answer)) {
    return `We couldn’t write out ${name}’s words this time. You can type them in.`;
  }
  return `Writing out ${name}’s words…`;
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  pal: { marginTop: 12, alignItems: 'center' },
  card: { marginTop: 14, backgroundColor: colors.white, borderRadius: radius.card, padding: 22 },
  // Questions are in Unbounded (CLAUDE.md).
  question: { marginTop: 6, fontFamily: fonts.display700, fontSize: 15, lineHeight: 20 },
  words: { marginTop: 14 },
  noWords: { marginTop: 14 },
  player: { marginTop: 22 },
  missingTitle: { marginTop: 60 },
  missingText: { marginTop: 10 },
  missingButton: { marginTop: 'auto' },
});
