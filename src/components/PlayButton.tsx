import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PauseIcon, PlayIcon } from '@/components/icons';
import { AppText, IconButton } from '@/components/ui';
import { createPlayback } from '@/recording/recorder';
import type { Playback } from '@/recording/types';
import { colors, fonts } from '@/theme/theme';

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Play / pause one saved clip, with its length (prototype 1.9). */
export function PlayButton({
  audio,
  mimeType,
  durationMs,
  color = colors.tangerine,
  iconColor = colors.ink,
}: {
  audio: ArrayBuffer;
  mimeType: string;
  durationMs: number;
  /** The pal's colour, and the icon colour that reads on it (onColor). */
  color?: string;
  iconColor?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const playback = useRef<Playback | null>(null);

  useEffect(() => {
    const p = createPlayback(audio, mimeType);
    p.onEnd(() => setPlaying(false));
    playback.current = p;
    return () => {
      p.dispose();
      playback.current = null;
    };
  }, [audio, mimeType]);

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

  return (
    <View style={styles.row}>
      <IconButton accessibilityLabel={playing ? 'Pause' : 'Play'} onPress={toggle} diameter={48} backgroundColor={color}>
        {playing ? <PauseIcon color={iconColor} /> : <PlayIcon color={iconColor} />}
      </IconButton>
      <View style={styles.dots} aria-hidden>
        {[8, 12, 7, 13, 9, 11, 6, 10].map((d, i) => (
          <View key={i} style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: i < 2 ? colors.ink : color }} />
        ))}
      </View>
      <AppText variant="small" style={styles.time}>
        {formatDuration(durationMs)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dots: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  time: { fontFamily: fonts.text800 },
});
