import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/theme';

/**
 * The four Shape Pals, drawn exactly as in the Version 2 prototypes
 * (prototypes/screens-by-flow/F1-02.dc.html, viewBox 0 0 120 130).
 *
 * Two roles (decision 22):
 * - A child's pal is her avatar and colour.
 * - A question's host pal is its category (Bloop feelings, Tri imagination,
 *   Squish silly, Arch big ideas).
 */
export type PalName = 'bloop' | 'tri' | 'squish' | 'arch';

export const PALS: Record<
  PalName,
  { label: string; category: string; color: string; colorName: 'ocean' | 'tangerine' | 'leaf' | 'bubblegum' }
> = {
  bloop: { label: 'Bloop', category: 'Feelings', color: colors.ocean, colorName: 'ocean' },
  tri: { label: 'Tri', category: 'Imagination', color: colors.tangerine, colorName: 'tangerine' },
  squish: { label: 'Squish', category: 'Silly', color: colors.leaf, colorName: 'leaf' },
  arch: { label: 'Arch', category: 'Big ideas', color: colors.bubblegum, colorName: 'bubblegum' },
};

/**
 * Moods drawn in the prototypes (F1-08 listening, F1-10 cheering, F1-14 relaxed).
 * Only Tri's are drawn so far; the other pals show their normal face until theirs are.
 */
export type PalMood = 'normal' | 'listening' | 'cheering' | 'relaxed';

type Props = { name: PalName; width?: number; accessibilityLabel?: string; mood?: PalMood };

export function Pal({ name, width = 112, accessibilityLabel, mood = 'normal' }: Props) {
  const height = (width * 130) / 120;
  const ink = colors.ink;
  const label = accessibilityLabel ?? PALS[name].label;

  return (
    <Svg width={width} height={height} viewBox="0 0 120 130" accessibilityRole="image" accessibilityLabel={label}>
      {name === 'bloop' && (
        <>
          <Path d="M45 104 v18 M75 104 v18" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          <Circle cx={60} cy={58} r={50} fill={colors.ocean} />
          <Ellipse cx={44} cy={50} rx={12} ry={15} fill={colors.white} />
          <Ellipse cx={76} cy={50} rx={12} ry={15} fill={colors.white} />
          <Circle cx={46} cy={54} r={6} fill={ink} />
          <Circle cx={78} cy={54} r={6} fill={ink} />
          <Path d="M48 78 q12 10 24 0" stroke={colors.white} strokeWidth={4} fill="none" strokeLinecap="round" />
        </>
      )}
      {name === 'tri' && (
        <>
          <Path d="M44 104 v18 M76 104 v18" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          {mood === 'cheering' && (
            <Path d="M24 70 L6 44 M96 70 L114 44" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          )}
          <Path
            d="M60 6 L114 104 L6 104 Z"
            fill={colors.tangerine}
            stroke={colors.tangerine}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {mood === 'normal' && (
            <>
              <Circle cx={60} cy={66} r={17} fill={colors.white} />
              <Circle cx={62} cy={68} r={7} fill={ink} />
            </>
          )}
          {mood === 'listening' && (
            <>
              <Circle cx={60} cy={64} r={18} fill={colors.white} />
              <Circle cx={60} cy={60} r={8} fill={ink} />
              <Circle cx={62.5} cy={57.5} r={2.4} fill={colors.white} />
              <Ellipse cx={60} cy={92} rx={6} ry={5} fill={ink} />
            </>
          )}
          {mood === 'cheering' && (
            <>
              <Circle cx={60} cy={62} r={17} fill={colors.white} />
              <Path d="M52 62 q8 -8 16 0" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
              <Path d="M50 84 q10 10 20 0 z" fill={ink} />
            </>
          )}
          {mood === 'relaxed' && (
            <>
              <Circle cx={60} cy={66} r={17} fill={colors.white} />
              <Path d="M50 68 q10 8 20 0" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
            </>
          )}
        </>
      )}
      {name === 'squish' && (
        <>
          <Path d="M42 104 v18 M78 104 v18" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          <Path d="M60 22 q-4 -14 10 -20 q4 14 -10 20" fill={colors.leaf} />
          <Rect x={12} y={20} width={96} height={86} rx={24} fill={colors.leaf} />
          <Circle cx={44} cy={54} r={7} fill={ink} />
          <Circle cx={76} cy={54} r={7} fill={ink} />
          <Path d="M42 72 q18 18 36 0 z" fill={ink} />
        </>
      )}
      {name === 'arch' && (
        <>
          <Path d="M40 100 v20 M80 100 v20" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          <Path d="M8 102 A52 52 0 0 1 112 102 Z" fill={colors.bubblegum} />
          <Ellipse cx={46} cy={72} rx={6} ry={8} fill={ink} />
          <Ellipse cx={74} cy={72} rx={6} ry={8} fill={ink} />
          <Path d="M54 87 q6 5 12 0" stroke={ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}
