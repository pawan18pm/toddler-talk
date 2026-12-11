import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PauseIcon, PlayIcon } from '@/components/icons';
import { AppText, IconButton } from '@/components/ui';
import { createPlayback } from '@/recording/recorder';
import type { ClipSource, Playback } from '@/recording/types';
import { colors, fonts } from '@/theme/theme';

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const DOTS = [8, 12, 7, 13, 9, 11, 6, 10];

/**
 * Play / pause one clip, with its length (prototypes 1.9, 5.1, 5.2).
 * `size="large"` is the big player on Play a memory.
 */
export function PlayButton({
  source,
  durationMs,
  color = colors.tangerine,
  iconColor = colors.ink,
  size = 'normal',
  label,
}: {
  source: ClipSource;
  durationMs: number;
  /** The pal's colour, and the icon colour that reads on it (onColor). */
  color?: string;
  iconColor?: string;
  size?: 'normal' | 'large';
  /** Words in place of the dots, e.g. "Listen while you edit" (prototype T.1). */
  label?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const playback = useRef<Playback | null>(null);
  const key = 'uri' in source ? source.uri : source.audio;

  useEffect(() => {
    const p = createPlayback(source);
    p.onEnd(() => setPlaying(false));
    playback.current = p;
    return () => {
      p.dispose();
      playback.current = null;
      setPlaying(false);
    };
    // Re-create only when the clip itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const toggle = async () => {
    const p = playback.current;
    if (!p) return;
    if (playing) {
      p.pause();
      setPlaying(false);
      return;
    }
    try {
      setPlaying(true);
      await p.play();
    } catch {
      setPlaying(false);
    }
  };

  const large = size === 'large';
  const buttonColor = large ? colors.ink : color;
  const buttonIcon = large ? colors.white : iconColor;

  return (
    <View style={styles.row}>
      <IconButton accessibilityLabel={playing ? 'Pause' : 'Play'} onPress={toggle} diameter={large ? 60 : 48} backgroundColor={buttonColor}>
        {playing ? <PauseIcon color={buttonIcon} size={large ? 20 : 18} /> : <PlayIcon color={buttonIcon} size={large ? 20 : 18} />}
      </IconButton>
      {label ? (
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
      ) : (
        <View style={styles.dots} aria-hidden>
          {DOTS.map((d, i) => (
            <View key={i} style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: i < 2 || (large && i < 3) ? colors.ink : color }} />
          ))}
        </View>
      )}
      <AppText variant="small" style={styles.time}>
        {formatDuration(durationMs)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dots: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  label: { flex: 1, fontFamily: fonts.text800 },
  time: { fontFamily: fonts.text800 },
});
