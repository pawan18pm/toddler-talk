import { Redirect } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { StyleSheet } from 'react-native';

import { LoadingScreen } from '@/components/Screen';
import { TabBarButton, TabBarList } from '@/components/TabBar';
import { useFamily } from '@/state/FamilyProvider';

/**
 * Today, Questions and Book tabs, with our own tab bar drawn to match the
 * prototype on both Android and web (expo-router/ui "headless" tabs).
 * Until a child is added, the app opens on 1.1 Open the app instead.
 */
export default function TabsLayout() {
  const { loading, children } = useFamily();
  if (loading) return <LoadingScreen />;
  if (children.length === 0) return <Redirect href="/welcome" />;

  return (
    <Tabs style={styles.fill}>
      <TabSlot style={styles.fill} />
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

const styles = StyleSheet.create({ fill: { flex: 1 } });
