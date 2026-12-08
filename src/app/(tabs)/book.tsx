import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChildAvatar } from "@/components/ChildAvatar";
import { PalShape } from "@/components/PalShape";
import { PlayButton } from "@/components/PlayButton";
import { AppText, Button } from "@/components/ui";
import { WeekStrip } from "@/components/WeekStrip";
import { bookSummary, cardDay, hostPal } from "@/lib/memories";
import { now } from "@/lib/now";
import { Pal, PALS, type PalName } from "@/pals/Pal";
import { useFamily } from "@/state/FamilyProvider";
import { answerClip, type Answer, type Child } from "@/storage/types";
import { colors, fonts, onColor, radius, size, space } from "@/theme/theme";

/**
 * 5.1 Little Book (prototype F5-01) and 5.9 Empty Book (F5-09).
 * Week strip, All / Favourites, and memory cards, newest first.
 * Every card opens 5.2 Play a memory.
 * Then & now arrives with the anniversary re-ask (Later), so its chip isn't shown yet.
 */
type Filter = "all" | "favourites";

export default function BookScreen() {
  const insets = useSafeAreaInsets();
  const { children, answers } = useFamily();
  const [filter, setFilter] = useState<Filter>("all");

  const child = children[0];
  const mine = useMemo(
    () =>
      child
        ? answers
            .filter((a) => a.childId === child.id)
            .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))
        : [],
    [answers, child],
  );
  if (!child) return null;

  const shown =
    filter === "favourites" ? mine.filter((a) => a.favourite) : mine;
  const palByDay: Record<string, PalName> = {};
  // Oldest first, so a day with two answers shows its first one's pal.
  for (const a of [...mine].reverse())
    palByDay[a.dateKey] ??= hostPal(a, child);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 18 }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <AppText variant="wordmark" color={colors.white}>
            toddler talk
          </AppText>
          <ChildAvatar child={child} label={`Viewing ${child.name}’s Book`} />
        </View>

        <AppText
          variant="title"
          color={colors.white}
          accessibilityRole="header"
          style={styles.title}
        >
          {child.name}’s Little Book
        </AppText>
        <AppText variant="label" color={colors.white} style={styles.summary}>
          {bookSummary(mine)}
        </AppText>

        {mine.length === 0 ? (
          <EmptyBook child={child} />
        ) : (
          <>
            <View style={styles.week}>
              <WeekStrip title={`${child.name}’s week`} palByDay={palByDay} />
            </View>

            <View
              style={styles.chips}
              accessibilityRole="radiogroup"
              accessibilityLabel="Filter"
            >
              <FilterChip
                label="All"
                on={filter === "all"}
                onPress={() => setFilter("all")}
              />
              <FilterChip
                label="Favourites"
                on={filter === "favourites"}
                onPress={() => setFilter("favourites")}
              />
            </View>

            <View style={styles.cards}>
              {shown.map((a, i) => (
                <MemoryCard
                  key={a.id}
                  answer={a}
                  child={child}
                  featured={i === 0}
                />
              ))}
              {shown.length === 0 && (
                <AppText variant="body" color={colors.white}>
                  No favourites yet. Tap the heart on a memory to keep it here.
                </AppText>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function FilterChip({
  label,
  on,
  onPress,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on, checked: on }}
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: on ? colors.sunshine : colors.glass },
      ]}
    >
      <AppText
        variant="label"
        color={on ? colors.ink : colors.white}
        style={on && styles.chipOn}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

/**
 * The newest memory is a white card with the pal shape and a play button;
 * older ones take their pal's colour (Bloop's would vanish on Ocean, so it stays white).
 */
function MemoryCard({
  answer,
  child,
  featured,
}: {
  answer: Answer;
  child: Child;
  featured: boolean;
}) {
  const pal = hostPal(answer, child);
  const host = PALS[pal];
  const background = featured || pal === "bloop" ? colors.white : host.color;
  const clip = answerClip(answer);
  const label = `${cardDay(answer.dateKey, now())} · ${host.category}`;

  // The play button sits outside the tappable area, so a button never holds another button.
  return (
    <View style={[styles.card, { backgroundColor: background }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${answer.questionText} Open this memory.`}
        onPress={() =>
          router.push({ pathname: "/memory/[id]", params: { id: answer.id } })
        }
        style={({ pressed }) => pressed && styles.pressed}
      >
        {featured ? (
          <View style={styles.cardTop}>
            <PalShape pal={pal} size={28} />
            <View style={styles.cardTopText}>
              <AppText
                variant="small"
                color={colors.inkSoft}
                style={styles.cardLabel}
              >
                {label}
              </AppText>
              {answer.words ? (
                <AppText variant="label" style={styles.cardQuestion}>
                  {answer.questionText}
                </AppText>
              ) : null}
            </View>
          </View>
        ) : (
          <>
            <AppText variant="small" style={styles.cardLabel}>
              {label}
            </AppText>
            {answer.words ? (
              <AppText variant="label" style={styles.cardQuestion}>
                {answer.questionText}
              </AppText>
            ) : null}
          </>
        )}

        {/* Words arrive with transcription (Later). Until then the question is the big line. */}
        <AppText variant="sheetTitle" style={styles.words}>
          {answer.words ? `“${answer.words}”` : answer.questionText}
        </AppText>
      </Pressable>

      {featured && clip && (
        <View style={styles.player}>
          <PlayButton
            source={clip}
            durationMs={answer.durationMs}
            color={host.color}
            iconColor={onColor[host.colorName]}
          />
        </View>
      )}
    </View>
  );
}

function EmptyBook({ child }: { child: Child }) {
  return (
    <View style={styles.empty}>
      <View>
        <Pal
          name={child.pal}
          width={120}
          accessibilityLabel={`${PALS[child.pal].label}, waiting with a question`}
        />
        <AppText variant="title" style={styles.emptyMark}>
          ?
        </AppText>
      </View>
      <AppText
        variant="sheetTitle"
        accessibilityRole="header"
        style={styles.emptyTitle}
      >
        {child.name}’s first page is waiting
      </AppText>
      <AppText variant="body" style={styles.emptyText}>
        Every answer you save lands here, with {child.name}’s age and the date.
      </AppText>
      <Button
        label={`Ask ${child.name} something`}
        onPress={() => router.navigate("/")}
        style={styles.emptyButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ocean },
  // Leave room at the bottom for the floating tab bar (and the demo bar).
  content: {
    paddingHorizontal: space.screenX,
    paddingBottom: size.tabBar + 90,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { marginTop: 12, fontSize: 25, lineHeight: 29 },
  summary: { marginTop: 4 },
  week: { marginTop: 14 },
  chips: { marginTop: 14, flexDirection: "row", gap: space.s },
  chip: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    justifyContent: "center",
  },
  chipOn: { fontFamily: fonts.text800 },
  cards: { marginTop: 14, gap: 12 },
  card: { borderRadius: radius.row, padding: 16 },
  pressed: { opacity: 0.85 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardTopText: { flex: 1 },
  cardLabel: { fontSize: 12, lineHeight: 16 },
  // Questions are in Unbounded (CLAUDE.md), smaller than the words.
  cardQuestion: { fontFamily: fonts.display600, fontSize: 13, lineHeight: 17, marginTop: 2 },
  words: {
    marginTop: 8,
    fontFamily: fonts.display700,
    fontSize: 18,
    lineHeight: 23,
  },
  player: { marginTop: 12 },
  empty: {
    marginTop: 20,
    backgroundColor: colors.white,
    borderRadius: radius.card,
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: "center",
  },
  emptyMark: { position: "absolute", right: -10, top: 0 },
  emptyTitle: {
    marginTop: 16,
    fontSize: 20,
    lineHeight: 24,
    textAlign: "center",
  },
  emptyText: { marginTop: 8, textAlign: "center" },
  emptyButton: { marginTop: 20, alignSelf: "stretch", height: 52 },
});
