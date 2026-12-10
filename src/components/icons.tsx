import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/theme';

/** Line icons copied from the Version 2 prototypes (24 x 24, stroke 2.2). */
type IconProps = { size?: number; color?: string };

const base = (size: number, color: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export function SunIcon({ size = 20, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Circle cx={12} cy={12} r={4} />
      <Path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Svg>
  );
}

export function GridIcon({ size = 20, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Rect x={4} y={4} width={7} height={7} rx={2} />
      <Rect x={13} y={4} width={7} height={7} rx={2} />
      <Rect x={4} y={13} width={7} height={7} rx={2} />
      <Rect x={13} y={13} width={7} height={7} rx={2} />
    </Svg>
  );
}

export function BookIcon({ size = 20, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
      <Path d="M4 21V5" />
    </Svg>
  );
}

export function MicIcon({ size = 20, color = colors.white }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Rect x={9} y={3} width={6} height={12} rx={3} />
      <Path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </Svg>
  );
}

export function SwapIcon({ size = 22, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" />
    </Svg>
  );
}

export function SpeakerIcon({ size = 20, color = colors.white }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6" />
    </Svg>
  );
}

export function GearIcon({ size = 20, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Circle cx={12} cy={12} r={3} />
      <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </Svg>
  );
}

/** Bloop's small face, used beside "Then try" tips. */
export function BloopFace({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Circle cx={20} cy={20} r={19} fill={colors.ocean} />
      <Path d="M9.5 17a4.5 5.5 0 1 0 9 0a4.5 5.5 0 1 0 -9 0" fill={colors.white} />
      <Path d="M21.5 17a4.5 5.5 0 1 0 9 0a4.5 5.5 0 1 0 -9 0" fill={colors.white} />
      <Circle cx={15} cy={18.5} r={2.2} fill={colors.ink} />
      <Circle cx={27} cy={18.5} r={2.2} fill={colors.ink} />
    </Svg>
  );
}

export function BackIcon({ size = 20, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)} strokeWidth={2.4}>
      <Path d="M15 18l-6-6 6-6" />
    </Svg>
  );
}

export function PlayIcon({ size = 18, color = colors.ink }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M7 4v16l13-8z" />
    </Svg>
  );
}

export function PauseIcon({ size = 18, color = colors.ink }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Rect x={6} y={4} width={4} height={16} rx={1} />
      <Rect x={14} y={4} width={4} height={16} rx={1} />
    </Svg>
  );
}

export function MicOffIcon({ size = 40, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Rect x={9} y={3} width={6} height={12} rx={3} />
      <Path d="M5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18" />
    </Svg>
  );
}

/** Favourite heart (prototype 5.2): filled Bubblegum when on, outline when off. */
export function HeartIcon({ size = 22, on = false }: { size?: number; on?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={on ? colors.bubblegum : 'none'} stroke={colors.ink} strokeWidth={2}>
      <Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    </Svg>
  );
}

/** Padlock on 1.11 Back it up (prototype F1-11). */
export function LockIcon({ size = 36, color = colors.white }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Rect x={5} y={11} width={14} height={10} rx={2} />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Svg>
  );
}

/** Tick in a list or a checkbox (prototype F1-11). */
export function CheckIcon({ size = 14, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)} strokeWidth={3}>
      <Path d="M5 12l5 5 9-10" />
    </Svg>
  );
}

/** No connection (prototype F1-17). */
export function OfflineIcon({ size = 40, color = colors.ink }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Path d="M5 12.5a10 10 0 0 1 4-2.3M19 12.5a10 10 0 0 0-3.5-2.1M2 9a15 15 0 0 1 5-3M22 9a15 15 0 0 0-11-3.9M8.5 16a5 5 0 0 1 7 0M3 3l18 18" />
      <Circle cx={12} cy={19.5} r={1} fill={color} />
    </Svg>
  );
}
