import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChildAvatar } from '@/components/ChildAvatar';
import { BloopFace, GearIcon, MicIcon, SwapIcon } from '@/components/icons';
import { PlayButton } from '@/components/PlayButton';
import { QUESTION_CARD_TOP_SPACE, QuestionCard } from '@/components/QuestionCard';
import { AppText, Button, IconButton } from '@/components/ui';
import { dateKey, daysBetween, now } from '@/lib/now';
import { PALS } from '@/pals/Pal';
import { QUESTIONS_BY_ID } from '@/questions/bank';
import { ageBand, ageLabel } from '@/questions/pick';
import { speak } from '@/speech/speech';
import { useFamily } from '@/state/FamilyProvider';
import { useRecordFlow } from '@/state/useRecordFlow';
import { answerClip } from '@/storage/types';
import { colors, fonts, onColor, radius, size, space } from '@/theme/theme';

/**
 * 2.2 Today (prototype F2-02): where the app opens once a child is added.
 * Once today's answer is saved, a "Saved today" card plays it back.
 * Swap (2.3, prototype F2-03) shows another question for the same age band,
 * with Undo. The gear opens S.2 Nudge time (the rest of Settings is cut for the test).
 * 2.2b (prototype N-16): from the day after an answer is saved, a gentle card
 * says it's only on this phone, until it's backed up. No red badges.
 */
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "Then: “Why?”" → shown as "Then try: “Why?”". Other tips show as "Tip: …". */
function splitTip(tip: string): { lead: string; rest: string } {
  if (tip.startsWith('Then: ')) return { lead: 'Then try: ', rest: tip.slice('Then: '.length) };
  return { lead: 'Tip: ', rest: tip };
}

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const { mode, family, children, answers, todaysQuestion, answerToday, swap, undoSwap, swapCount } = useFamily();
  const { record, starting } = useRecordFlow();

  const child = children[0];
  if (!child) return null;

  const today = now();
  const saved = answerToday(child);
  const picked = todaysQuestion(child);
  // Once answered, show the question that was actually asked (it may have been a swap).
  const answeredQ = saved ? QUESTIONS_BY_ID[saved.questionId] : undefined;
  const question = answeredQ && saved ? { ...picked, ...answeredQ, askText: saved.questionText } : picked;
  const swapped = !saved && swapCount(child) > 0;
  const band = ageBand(question.ageYears).replace('-', '–');
  const clip = saved ? answerClip(saved) : null;
  const dayNumber = family ? daysBetween(new Date(family.createdAt), today) + 1 : 1;
  const tip = splitTip(question.askTip);
  const host = PALS[question.pal];
  // Only answers from before today count, so the card waits until the next day.
  const onlyHere = mode === 'family' ? answers.filter((a) => !a.backedUpAt && !!a.audio && a.dateKey < dateKey(today)) : [];
  const firstOnly = onlyHere.length === answers.filter((a) => !!a.audio).length && onlyHere.length === 1;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 18 }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="wordmark">toddler talk</AppText>
          <View style={styles.headerRight}>
            <IconButton accessibilityLabel="Settings" onPress={() => router.push('/nudge-time')}>
              <GearIcon />
            </IconButton>
            <ChildAvatar child={child} label={`Asking ${child.name}`} />
          </View>
        </View>

        {onlyHere.length > 0 && (
          <View style={styles.backup}>
            <View style={styles.backupText}>
              <AppText variant="bodyStrong" color={colors.white}>
                {firstOnly ? `${child.name}’s first answer is only on this phone.` : `${onlyHere.length} answers are only on this phone.`}
              </AppText>
              <AppText variant="label" color={colors.white} style={styles.backupSub}>
                Back it up so it’s never lost.
              </AppText>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push('/back-it-up')} style={styles.backupButton}>
              <AppText variant="label" style={styles.backupButtonText}>
                Back it up
              </AppText>
            </Pressable>
          </View>
        )}

        <AppText variant="label" style={styles.dayLine}>
          {WEEKDAYS[today.getDay()]} · day {dayNumber}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          Today, ask {child.name}
        </AppText>

        <View style={{ marginTop: QUESTION_CARD_TOP_SPACE }}>
          <QuestionCard
            host={question.pal}
            ageLabel={ageLabel(question.ageYears)}
            question={question.askText}
            onReadAloud={() => speak(question.askText)}
          />
        </View>

        {saved ? (
          <View style={styles.savedCard}>
            <AppText variant="small" color={colors.inkSoft}>
              Saved today
            </AppText>
            <AppText variant="label" style={styles.savedText}>
              {child.name}’s answer is kept on this phone.
            </AppText>
            {clip && (
              <View style={styles.player}>
                <PlayButton source={clip} durationMs={saved.durationMs} color={host.color} iconColor={onColor[host.colorName]} />
              </View>
            )}
          </View>
        ) : (
          <>
            {swapped && (
              <View style={styles.swapped} accessibilityRole="alert">
                <AppText variant="label" color={colors.white} style={styles.swappedText}>
                  Swapped. Another one for {band}s.
                </AppText>
                <Pressable accessibilityRole="button" accessibilityLabel="Undo swap" onPress={() => undoSwap(child)} hitSlop={10}>
                  <AppText variant="label" color={colors.sunshine} style={styles.undo}>
                    Undo
                  </AppText>
                </Pressable>
              </View>
            )}

            <View style={styles.tip}>
              <BloopFace />
              <AppText variant="body" style={styles.tipText}>
                <AppText variant="bodyStrong">{tip.lead}</AppText>
                {tip.rest}
              </AppText>
            </View>

            <View style={styles.actions}>
              <Button
                label={`Save ${child.name}’s answer`}
                icon={<MicIcon />}
                style={styles.save}
                disabled={starting}
                onPress={() => record(child, question, 'today')}
              />
              <IconButton accessibilityLabel={swapped ? 'Swap again' : 'Swap question'} diameter={size.button} outlined onPress={() => swap(child)}>
                <SwapIcon />
              </IconButton>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sunshine },
  // Leave room at the bottom for the floating tab bar.
  content: { paddingHorizontal: space.screenX, paddingBottom: size.tabBar + 90 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerRight: { flexDirection: 'row', gap: space.s },
  dayLine: { marginTop: 16 },
  backup: {
    marginTop: 14,
    backgroundColor: colors.ink,
    borderRadius: radius.row,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backupText: { flex: 1 },
  backupSub: { marginTop: 2, fontFamily: fonts.text600 },
  backupButton: {
    height: size.iconButton,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.sunshine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backupButtonText: { fontFamily: fonts.text800 },
  tip: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.row,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  tipText: { flex: 1 },
  swapped: {
    marginTop: 12,
    backgroundColor: colors.ink,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  swappedText: { flex: 1 },
  undo: { fontFamily: fonts.text800, textDecorationLine: 'underline' },
  actions: { marginTop: 14, flexDirection: 'row', gap: 10 },
  save: { flex: 1 },
  savedCard: { marginTop: 12, backgroundColor: colors.white, borderRadius: 24, padding: 18 },
  savedText: { marginTop: 4, fontFamily: fonts.text800 },
  player: { marginTop: 14 },
});
