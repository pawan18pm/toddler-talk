import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { PALS, type PalName } from '@/pals/Pal';

/**
 * A pal's plain shape, with no face: Bloop's circle, Tri's triangle, Squish's
 * square, Arch's dome. Used in the week strip and on memory cards
 * (design system "Week strip" and "Memory card").
 */
export function PalShape({ pal, size = 26 }: { pal: PalName; size?: number }) {
  const fill = PALS[pal].color;
  return (
    <Svg width={size} height={size} viewBox="0 0 26 26" aria-hidden>
      {pal === 'bloop' && <Circle cx={13} cy={13} r={13} fill={fill} />}
      {pal === 'tri' && <Path d="M13 1 L25 25 L1 25 Z" fill={fill} stroke={fill} strokeWidth={2} strokeLinejoin="round" />}
      {pal === 'squish' && <Rect x={0} y={0} width={26} height={26} rx={7} fill={fill} />}
      {pal === 'arch' && <Path d="M0 24 A13 13 0 0 1 26 24 Z" fill={fill} />}
    </Svg>
  );
}
