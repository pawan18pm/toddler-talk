/**
 * Version 2 design tokens (Shape Pals · Unbounded + Figtree).
 * Source: docs/02-experience/design-system/canvas/ and prototypes/screens-by-flow/.
 * Use these everywhere. Never hand-pick a colour or size in a screen.
 */

export const colors = {
  // Brand palette
  sunshine: '#FFC933',
  tangerine: '#FF5A26',
  ocean: '#2D3CF0',
  leaf: '#16A05A',
  bubblegum: '#FF9ED2',
  white: '#FFFFFF',
  ink: '#15141F',

  // Supporting greys and tints used across the prototypes
  inkSoft: '#45434F', // secondary text
  muted: '#8B8996', // dashed borders, quiet icons
  handle: '#D6D4DC', // sheet handle
  line: '#F1EFE8', // dividers on white
  cream: '#FFF4CF', // rows on white sheets
  scrim: 'rgba(21, 20, 31, 0.5)', // behind sheets and dialogs
  glass: 'rgba(255, 255, 255, 0.18)', // unselected chips on Ocean (prototype 5.1)
} as const;

/** Text on Sunshine, Tangerine, Leaf and Bubblegum is Ink. White text only on Ocean and Ink. */
export const onColor: Record<keyof typeof colors, string> = {
  sunshine: colors.ink,
  tangerine: colors.ink,
  ocean: colors.white,
  leaf: colors.ink,
  bubblegum: colors.ink,
  white: colors.ink,
  ink: colors.white,
  inkSoft: colors.white,
  muted: colors.ink,
  handle: colors.ink,
  line: colors.ink,
  cream: colors.ink,
  scrim: colors.white,
  glass: colors.white,
};

export const radius = {
  card: 28,
  row: 22,
  tabItem: 16,
  pill: 999,
} as const;

export const size = {
  button: 56,
  buttonSmall: 48,
  iconButton: 44,
  tabBar: 64,
  screenWidthDesign: 390, // prototypes are drawn at 390 x 844
} as const;

export const space = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
  screenX: 20, // left/right padding on every screen
} as const;

/** Font family names, one per weight (custom fonts on Android need a family per weight). */
export const fonts = {
  display600: 'Unbounded_600SemiBold',
  display700: 'Unbounded_700Bold',
  display800: 'Unbounded_800ExtraBold',
  text500: 'Figtree_500Medium',
  text600: 'Figtree_600SemiBold',
  text700: 'Figtree_700Bold',
  text800: 'Figtree_800ExtraBold',
} as const;

/**
 * Type scale. Unbounded for the wordmark, headings, questions and answers.
 * Figtree for everything a grown-up reads.
 */
export const type = {
  wordmark: { fontFamily: fonts.display800, fontSize: 18, letterSpacing: -0.54 },
  title: { fontFamily: fonts.display800, fontSize: 28, lineHeight: 31, letterSpacing: -0.84 },
  question: { fontFamily: fonts.display800, fontSize: 28, lineHeight: 31, letterSpacing: -0.56 },
  answer: { fontFamily: fonts.display800, fontSize: 26, lineHeight: 31, letterSpacing: -0.52 },
  sheetTitle: { fontFamily: fonts.display800, fontSize: 22, lineHeight: 26 },
  body: { fontFamily: fonts.text600, fontSize: 15, lineHeight: 20 },
  bodyStrong: { fontFamily: fonts.text800, fontSize: 15, lineHeight: 20 },
  label: { fontFamily: fonts.text700, fontSize: 14, lineHeight: 18 },
  button: { fontFamily: fonts.text800, fontSize: 16 },
  chip: { fontFamily: fonts.text800, fontSize: 12 },
  small: { fontFamily: fonts.text700, fontSize: 13, lineHeight: 17 },
} as const;

export const theme = { colors, onColor, radius, size, space, fonts, type };
export type ColorName = keyof typeof colors;
