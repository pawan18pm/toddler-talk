import { StyleSheet, View } from 'react-native';

import type { AlertState } from '@/notifications/types';
import { colors, radius, space } from '@/theme/theme';

import { AppText } from './ui';

/**
 * How to get nudges on this phone, when they aren't on (story 1.3 AC3,
 * user-flows §7 "Nudges are off"). Calm, no warning colours.
 */
const HELP: Record<Exclude<AlertState, 'on' | 'off'>, { title: string; lines: string[]; steps?: boolean }> = {
  'needs-home-screen': {
    title: 'On iPhone, nudges come to the Home Screen app',
    steps: true,
    lines: [
      'Back up your answers first, so they come with you.',
      'In Safari, tap Share, then Add to Home Screen.',
      'Open toddler talk from your Home Screen, sign in, and turn on nudges from the gear on Today.',
    ],
  },
  blocked: {
    title: 'Alerts are blocked for this site',
    lines: [
      'Android Chrome: tap the icon next to the web address, then Permissions, and allow Notifications.',
      'iPhone Home Screen app: open Settings, then Notifications, then toddler talk.',
      'Then come back here.',
    ],
  },
  unsupported: {
    title: 'This browser can’t show nudges',
    lines: ['Today still has the question whenever you open the app.'],
  },
};

export function AlertHelp({ state }: { state: AlertState }) {
  if (state === 'on' || state === 'off') return null;
  const help = HELP[state];
  return (
    <View style={styles.card} accessibilityRole="summary">
      <AppText variant="bodyStrong">{help.title}</AppText>
      {help.lines.map((line, i) => (
        <AppText key={i} variant="body" style={styles.line}>
          {help.steps ? `${i + 1}. ${line}` : line}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.row, padding: space.l, gap: 6 },
  line: { color: colors.inkSoft },
});
