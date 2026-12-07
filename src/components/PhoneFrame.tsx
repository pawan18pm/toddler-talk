import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors, radius, size, space } from '@/theme/theme';

/** Wider than any phone: a laptop or desktop browser. */
const WIDE_SCREEN = 600;

/**
 * On a laptop, show the app at phone size (390 × 844, like the prototypes),
 * centred on an Ink backdrop, so it reads as an app rather than a stretched website.
 * On a phone it does nothing: the app fills the screen as usual.
 * It decides by screen width, not by platform, so screens never need to know.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  if (width < WIDE_SCREEN) return <>{children}</>;

  const phoneHeight = Math.min(844, height - space.xxl * 2);
  return (
    <View style={styles.backdrop}>
      <View style={[styles.phone, { height: phoneHeight }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phone: {
    width: size.screenWidthDesign,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.sunshine,
  },
});
