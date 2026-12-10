import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BackIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { AppText, IconButton } from '@/components/ui';
import { Pal, PALS, type PalName } from '@/pals/Pal';
import { colors, onColor, radius } from '@/theme/theme';

/**
 * The portfolio story (Day 3): the problem, who it's for, the flows, the design
 * system, key decisions and what's next. Linked from 1.1 Welcome.
 * Results wait for the friend-family test; nothing here is made up.
 */
const PAL_ORDER: PalName[] = ['bloop', 'tri', 'squish', 'arch'];
const SWATCHES = ['sunshine', 'tangerine', 'ocean', 'leaf', 'bubblegum', 'ink'] as const;

const SECTIONS: { title: string; lines: string[] }[] = [
  {
    title: 'The problem',
    lines: [
      'Toddlers say wonderful things when you ask them the right question. By bedtime, most of it is forgotten.',
      'Parents rarely have a good question ready, and a phone video is too much fuss in the moment.',
    ],
  },
  {
    title: 'Who it’s for',
    lines: [
      'A parent of a child aged 1 to 5, with their phone at hand at dinner, bath time, in the car or at bedtime.',
      'The job: “Give me a good question to ask my child right now, and keep the answer, in their own voice, for good.”',
    ],
  },
  {
    title: 'What it does',
    lines: [
      'One question a day, matched to the child’s age, asked by one of four pals.',
      'Record the answer in seconds. It’s saved on the phone first, so it’s safe even with no signal.',
      'Every answer goes into the child’s Little Book, to play back any time.',
      'Sign in with Google to back it up privately, and hear the same answers on another phone.',
    ],
  },
  {
    title: 'How it was made',
    lines: [
      'A one-page brief, then eight user flows with 43 decisions, stories with acceptance criteria, and a prototype for every screen.',
      'Built in thin slices, each one working end to end and checked on Android Chrome and iPhone Safari before the next.',
    ],
  },
  {
    title: 'Key decisions',
    lines: [
      'Save on the phone first, upload after. A recording is never lost to a bad connection.',
      'No streaks, red badges or guilt. Skipping a day is always fine.',
      'Children’s voices stay private: a private audio store, database rules so each family sees only its own answers, and data kept in India.',
      'One codebase for the website now and an Android app later.',
      '₹0 running cost: free plans only.',
    ],
  },
  {
    title: 'Results',
    lines: ['Testing with 5 to 10 friend families comes next. Real results will be added here after that test.'],
  },
  {
    title: 'What’s next',
    lines: [
      'Share an answer with Grandma by private link, with no app needed.',
      'Words written out from each answer, a gentle daily nudge, and a Little Book for each child.',
      'Hearing the same question a year later: then and now.',
    ],
  },
];

export default function CaseStudyScreen() {
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <Screen background={colors.sunshine}>
      <View style={styles.top}>
        <IconButton accessibilityLabel="Back" onPress={back}>
          <BackIcon />
        </IconButton>
      </View>
      <AppText variant="wordmark" style={styles.kicker}>
        toddler talk · case study
      </AppText>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        One question a day. Their voice, kept for good.
      </AppText>

      {SECTIONS.slice(0, 3).map((s) => (
        <Section key={s.title} {...s} />
      ))}

      <View style={styles.card}>
        <AppText variant="sheetTitle" accessibilityRole="header">
          The design system
        </AppText>
        <AppText variant="body" style={styles.line}>
          Four pals host the questions. Bold flat colours, Unbounded for headings and questions, Figtree for everything else.
        </AppText>
        <View style={styles.pals}>
          {PAL_ORDER.map((p) => (
            <View key={p} style={styles.pal}>
              <Pal name={p} width={64} />
              <AppText variant="small">{PALS[p].label}</AppText>
              <AppText variant="small" color={colors.inkSoft}>
                {PALS[p].category}
              </AppText>
            </View>
          ))}
        </View>
        <View style={styles.swatches}>
          {SWATCHES.map((c) => (
            <View key={c} style={[styles.swatch, { backgroundColor: colors[c] }]}>
              <AppText variant="small" color={onColor[c]}>
                {c}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      {SECTIONS.slice(3).map((s) => (
        <Section key={s.title} {...s} />
      ))}
    </Screen>
  );
}

function Section({ title, lines }: { title: string; lines: string[] }) {
  return (
    <View style={styles.card}>
      <AppText variant="sheetTitle" accessibilityRole="header">
        {title}
      </AppText>
      {lines.map((l) => (
        <AppText key={l} variant="body" style={styles.line}>
          {l}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row' },
  kicker: { marginTop: 18 },
  title: { marginTop: 8 },
  card: { marginTop: 14, backgroundColor: colors.white, borderRadius: radius.row, padding: 18, gap: 8 },
  line: { fontSize: 15, lineHeight: 22 },
  pals: { marginTop: 8, flexDirection: 'row', justifyContent: 'space-between' },
  pal: { alignItems: 'center', gap: 2 },
  swatches: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatch: { borderRadius: radius.pill, paddingVertical: 8, paddingHorizontal: 12 },
});
