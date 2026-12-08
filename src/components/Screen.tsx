import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, space } from '@/theme/theme';

/**
 * A full-height screen in one of the brand colours, padded below the status
 * bar like the prototypes (390 × 844). It scrolls on short phones, and a child
 * with `marginTop: 'auto'` sits at the bottom on tall ones.
 *
 * `footer` (the main buttons) is pinned to the bottom, outside the scroll, so
 * it's always on screen even on short phones; the rest scrolls above it.
 */
export function Screen({
  background = colors.sunshine,
  top = 18,
  bottom = 32,
  sides = space.screenX,
  style,
  footer,
  children,
}: {
  background?: string;
  top?: number;
  bottom?: number;
  sides?: number;
  style?: StyleProp<ViewStyle>;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.fill, { backgroundColor: background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + top, paddingBottom: footer ? space.l : insets.bottom + bottom, paddingHorizontal: sides },
          style,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      {footer && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + space.xl, paddingHorizontal: sides }]}>{footer}</View>
      )}
    </View>
  );
}

/** Blank brand-colour screen while the phone's storage loads (a split second). */
export function LoadingScreen() {
  return <View style={[styles.fill, { backgroundColor: colors.sunshine }]} />;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1 },
  footer: { paddingTop: space.m, gap: 10 },
});
