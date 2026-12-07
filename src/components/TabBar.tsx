import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native';
import type { TabListProps, TabTriggerSlotProps } from 'expo-router/ui';

import { BookIcon, GridIcon, SunIcon } from '@/components/icons';
import { colors, radius, size, type } from '@/theme/theme';

/**
 * The floating tab bar (prototypes/screens-by-flow/TabBar.dc.html).
 * The active tab shows its label on a coloured pill:
 * Today = Ocean (white text), Questions = Leaf, Book = Sunshine.
 */
export type TabKey = 'today' | 'questions' | 'book';

const TAB_STYLE: Record<TabKey, { label: string; a11y: string; bg: string; fg: string; Icon: typeof SunIcon }> = {
  today: { label: 'Today', a11y: 'Today', bg: colors.ocean, fg: colors.white, Icon: SunIcon },
  questions: { label: 'Questions', a11y: 'Questions', bg: colors.leaf, fg: colors.ink, Icon: GridIcon },
  book: { label: 'Book', a11y: 'Little Book', bg: colors.sunshine, fg: colors.ink, Icon: BookIcon },
};

export function TabBarList({ children, ...rest }: TabListProps & { children?: ReactNode }) {
  return (
    <View {...rest} style={styles.outer} accessibilityRole="tablist">
      <View style={styles.bar}>{children}</View>
    </View>
  );
}

export function TabBarButton({ tab, isFocused, ...rest }: TabTriggerSlotProps & { tab: TabKey }) {
  const t = TAB_STYLE[tab];
  return (
    <Pressable
      // expo-router/ui passes press handlers and a ref through these props.
      {...(rest as PressableProps)}
      accessibilityRole="tab"
      accessibilityLabel={t.a11y}
      accessibilityState={{ selected: !!isFocused }}
      style={[styles.item, isFocused && { backgroundColor: t.bg }]}>
      {isFocused ? (
        <>
          <t.Icon size={16} color={t.fg} />
          <Text style={[type.label, styles.label, { color: t.fg }]}>{t.label}</Text>
        </>
      ) : (
        <t.Icon size={20} color={colors.ink} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
  bar: {
    height: size.tabBar,
    backgroundColor: colors.white,
    borderRadius: radius.row,
    padding: 8,
    flexDirection: 'row',
    gap: 6,
  },
  item: {
    flex: 1,
    borderRadius: radius.tabItem,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  label: { fontFamily: type.button.fontFamily },
});
