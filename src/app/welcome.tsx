import { Link, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { useShortScreen } from '@/components/useShortScreen';
import { AppText, Button } from '@/components/ui';
import { Pal } from '@/pals/Pal';
import { useFamily } from '@/state/FamilyProvider';
import { colors, fonts, space } from '@/theme/theme';

/**
 * 1.1 Open the app (prototype Main).
 * "I already have an account" opens A.1 Welcome back (Google sign-in, Day 3).
 * 🔒 "Try the demo" opens a built-in sample family held only in memory: no
 * sign-in, nothing saved on the phone, nothing sent anywhere.
 */
export default function WelcomeScreen() {
  const { enterDemo } = useFamily();
  // On short phones the pals shrink so the whole screen fits without scrolling.
  // Three buttons here, so "short" starts a little taller than on other screens.
  const short = useShortScreen(820);
  const k = short ? 0.62 : 1;
  const tryDemo = async () => {
    await enterDemo();
    router.replace('/');
  };
  return (
    <Screen
      sides={space.xxl}
      footer={
        <>
          <Button label="Get started" onPress={() => router.push('/pals')} />
          <Button label="Try the demo" variant="secondary" accessibilityLabel="Try the demo with a sample family" onPress={tryDemo} />
          <Button label="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
        </>
      }>
      <View style={styles.header}>
        <AppText variant="wordmark">toddler talk</AppText>
        <Link href="/case-study" accessibilityRole="link" style={styles.caseStudy}>
          Case study
        </Link>
      </View>

      <View style={[styles.pals, { height: 330 * k, width: short ? 342 * k : undefined, alignSelf: short ? 'center' : 'stretch', marginTop: short ? 16 : 40 }]} aria-hidden>
        <View style={[styles.pal, { left: 4 * k, top: 30 * k }]}>
          <Pal name="bloop" width={150 * k} />
        </View>
        <View style={[styles.pal, { right: 0, top: 0 }]}>
          <Pal name="tri" width={160 * k} />
        </View>
        <View style={[styles.pal, { left: 40 * k, top: 186 * k }]}>
          <Pal name="squish" width={130 * k} />
        </View>
        <View style={[styles.pal, { right: 20 * k, top: 180 * k }]}>
          <Pal name="arch" width={140 * k} />
        </View>
      </View>

      <AppText variant="title" accessibilityRole="header" style={[styles.headline, short && styles.headlineShort]}>
        One question a day. Their voice, kept for good.
      </AppText>
      <AppText variant="body" style={styles.sub}>
        Ask, laugh, record. The pals bring the questions.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  caseStudy: { fontFamily: fonts.text800, fontSize: 14, color: colors.ink, textDecorationLine: 'underline' },
  pals: { position: 'relative' },
  pal: { position: 'absolute' },
  headline: { marginTop: 34, fontSize: 32, lineHeight: 35 },
  headlineShort: { marginTop: 18, fontSize: 28, lineHeight: 31 },
  sub: { marginTop: 12, fontSize: 16, lineHeight: 23 },
});
