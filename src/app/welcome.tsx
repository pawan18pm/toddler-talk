import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { AppText, Button } from '@/components/ui';
import { Pal } from '@/pals/Pal';
import { space } from '@/theme/theme';

/**
 * 1.1 Open the app (prototype Main).
 * "I already have an account" arrives with sign-in (Day 3) and "Try the demo"
 * on Day 2: hidden until they work, so no one taps a dead button.
 */
export default function WelcomeScreen() {
  return (
    <Screen sides={space.xxl}>
      <AppText variant="wordmark">toddler talk</AppText>

      <View style={styles.pals} aria-hidden>
        <View style={[styles.pal, { left: 4, top: 30 }]}>
          <Pal name="bloop" width={150} />
        </View>
        <View style={[styles.pal, { right: 0, top: 0 }]}>
          <Pal name="tri" width={160} />
        </View>
        <View style={[styles.pal, { left: 40, top: 186 }]}>
          <Pal name="squish" width={130} />
        </View>
        <View style={[styles.pal, { right: 20, top: 180 }]}>
          <Pal name="arch" width={140} />
        </View>
      </View>

      <AppText variant="title" accessibilityRole="header" style={styles.headline}>
        One question a day. Their voice, kept for good.
      </AppText>
      <AppText variant="body" style={styles.sub}>
        Ask, laugh, record. The pals bring the questions.
      </AppText>

      <View style={styles.actions}>
        <Button label="Get started" onPress={() => router.push('/pals')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pals: { position: 'relative', height: 330, marginTop: 40 },
  pal: { position: 'absolute' },
  headline: { marginTop: 34, fontSize: 32, lineHeight: 35 },
  sub: { marginTop: 12, fontSize: 16, lineHeight: 23 },
  actions: { marginTop: 'auto', paddingTop: 24, gap: 10 },
});
