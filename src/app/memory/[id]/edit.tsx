import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { BackIcon } from '@/components/icons';
import { PlayButton } from '@/components/PlayButton';
import { LoadingScreen, Screen } from '@/components/Screen';
import { AppText, Button, IconButton } from '@/components/ui';
import { longDay } from '@/lib/memories';
import { useFamily } from '@/state/FamilyProvider';
import { answerClip } from '@/storage/types';
import { colors, fonts, radius, size } from '@/theme/theme';

/** The database keeps up to 2,000 characters of words. */
const MAX_WORDS = 2000;

/**
 * T.1 Edit words (prototype N-12, story 7.6): the parent fixes what
 * transcription heard, while listening. Only the words change; the audio is
 * never edited. The words are saved on the phone first, and back-up sends
 * them on, marked "edited" so transcription never overwrites them.
 *
 * "Whose answer?" (tags) is left out: one child per family for now.
 */
export default function EditWordsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { loading, mode, children, answers, saveWords } = useFamily();
  const answer = answers.find((a) => a.id === id);
  const [words, setWords] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (loading) return <LoadingScreen />;
  // The demo is in memory only, and a missing answer has nothing to edit.
  if (mode !== 'family' || !answer) return <Redirect href={{ pathname: '/memory/[id]', params: { id: id ?? '' } }} />;

  const child = children.find((c) => c.id === answer.childId);
  const name = child?.name ?? 'your child';
  const text = words ?? answer.words ?? '';
  const clip = answerClip(answer);
  const changed = text.trim() !== (answer.words ?? '').trim();

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/memory/[id]', params: { id: answer.id } });
  };

  const save = async () => {
    if (!changed) return close();
    setSaving(true);
    try {
      await saveWords(answer.id, text);
      close();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <View style={styles.top}>
        <IconButton accessibilityLabel="Cancel" onPress={close}>
          <BackIcon />
        </IconButton>
        <Button label="Save" onPress={() => void save()} disabled={saving} style={styles.save} />
      </View>

      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        Edit words
      </AppText>
      <AppText variant="label" color={colors.inkSoft} style={styles.context}>
        {longDay(answer.dateKey)} · {answer.questionText}
      </AppText>

      {clip && (
        <View style={styles.listen}>
          <PlayButton source={clip} durationMs={answer.durationMs} color={colors.ink} iconColor={colors.white} label="Listen while you edit" />
        </View>
      )}

      <AppText variant="label" style={styles.fieldLabel}>
        What was said
      </AppText>
      <TextInput
        value={text}
        onChangeText={setWords}
        accessibilityLabel="What was said"
        multiline
        maxLength={MAX_WORDS}
        autoCapitalize="sentences"
        autoComplete="off"
        textAlignVertical="top"
        style={styles.input}
      />
      <AppText variant="small" color={colors.inkSoft} style={styles.note}>
        Only the words change. {name}’s voice stays exactly as recorded.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  save: { height: size.iconButton },
  title: { marginTop: 18 },
  context: { marginTop: 6 },
  listen: { marginTop: 16, backgroundColor: colors.white, borderRadius: radius.pill, paddingVertical: 6, paddingLeft: 6, paddingRight: 16 },
  fieldLabel: { marginTop: 16, fontFamily: fonts.text800 },
  // Answers are in Unbounded (CLAUDE.md).
  input: {
    marginTop: 8,
    minHeight: 150,
    padding: 16,
    borderRadius: radius.row,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.white,
    fontFamily: fonts.display700,
    fontSize: 20,
    lineHeight: 26,
    color: colors.ink,
  },
  note: { marginTop: 8, marginLeft: 4 },
});
