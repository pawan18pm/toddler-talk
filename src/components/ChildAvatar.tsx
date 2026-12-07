import { StyleSheet } from 'react-native';

import { AppText, IconButton } from '@/components/ui';
import { PALS } from '@/pals/Pal';
import type { Child } from '@/storage/types';
import { onColor } from '@/theme/theme';

/** The child's initial in her pal's colour, top right (decision 22, 35). */
export function ChildAvatar({ child, label, onPress }: { child: Child; label: string; onPress?: () => void }) {
  const pal = PALS[child.pal];
  return (
    <IconButton accessibilityLabel={label} backgroundColor={pal.color} onPress={onPress}>
      <AppText variant="wordmark" color={onColor[pal.colorName]} style={styles.letter}>
        {child.name.charAt(0).toUpperCase()}
      </AppText>
    </IconButton>
  );
}

const styles = StyleSheet.create({ letter: { fontSize: 16 } });
