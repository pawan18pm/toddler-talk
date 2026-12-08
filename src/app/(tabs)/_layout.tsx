import { Redirect, router } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { LoadingScreen } from '@/components/Screen';
import { TabBarButton, TabBarList } from '@/components/TabBar';
import { AppText } from '@/components/ui';
import { useFamily } from '@/state/FamilyProvider';
import { colors, fonts, radius, size } from '@/theme/theme';

/**
 * Today, Questions and Book tabs, with our own tab bar drawn to match the
 * prototype on both Android and web (expo-router/ui "headless" tabs).
 * Until a child is added, the app opens on 1.1 Open the app instead.
 * In the demo, a slim bar above the tab bar says so and offers Leave demo.
 */
export default function TabsLayout() {
  const { loading, children, mode, leaveDemo } = useFamily();
  if (loading) return <LoadingScreen />;
  if (children.length === 0) return <Redirect href="/welcome" />;

  return (
    <Tabs style={styles.fill}>
      <TabSlot style={styles.fill} />
      {mode === 'demo' && (
        <View style={styles.demoBar} accessibilityRole="summary">
          <AppText variant="label" color={colors.white}>
            Sample family
          </AppText>
          <Pressable
            accessibilityRole="button"
            onPress={async () => {
              await leaveDemo();
              router.replace('/');
            }}
            hitSlop={10}>
            <AppText variant="label" color={colors.sunshine} style={styles.leave}>
              Leave demo
            </AppText>
          </Pressable>
        </View>
      )}
      <TabList asChild>
        <TabBarList>
          <TabTrigger name="today" href="/" asChild>
            <TabBarButton tab="today" />
          </TabTrigger>
          <TabTrigger name="questions" href="/questions" asChild>
            <TabBarButton tab="questions" />
          </TabTrigger>
          <TabTrigger name="book" href="/book" asChild>
            <TabBarButton tab="book" />
          </TabTrigger>
        </TabBarList>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // Sits just above the floating tab bar (left/right 16, bottom 16, height 64).
  demoBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16 + size.tabBar + 8,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leave: { fontFamily: fonts.text800, textDecorationLine: 'underline' },
});
