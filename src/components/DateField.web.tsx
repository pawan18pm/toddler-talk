import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, fonts } from '@/theme/theme';

/**
 * Birthday field, website version: the browser's own date input, so Android
 * Chrome and iPhone Safari show the phone's native date picker.
 * Value is "YYYY-MM-DD" (or "" when empty).
 */
export function DateField({
  value,
  onChange,
  min,
  max,
  accessibilityLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  min?: string;
  max?: string;
  accessibilityLabel: string;
}) {
  return (
    <View style={styles.wrap}>
      <input
        type="date"
        value={value}
        min={min}
        max={max}
        aria-label={accessibilityLabel}
        // Phone browsers differ in which event a picked date fires, so listen to all three.
        onChange={(e) => onChange(e.currentTarget.value)}
        onInput={(e) => onChange(e.currentTarget.value)}
        onBlur={(e) => onChange(e.currentTarget.value)}
        style={{
          boxSizing: 'border-box',
          width: '100%',
          height: 54,
          border: 'none',
          borderRadius: 18,
          background: colors.white,
          padding: '0 16px',
          fontFamily: fonts.text700,
          fontSize: 17,
          color: value ? colors.ink : 'transparent',
          outline: 'none',
          WebkitAppearance: 'none',
          appearance: 'none',
          display: 'flex',
          alignItems: 'center',
        }}
      />
      {!value && (
        <View style={styles.placeholder} pointerEvents="none">
          <AppText variant="body" color={colors.muted} style={styles.placeholderText}>
            Tap to pick a date
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  placeholder: { position: 'absolute', left: 16, top: 0, bottom: 0, justifyContent: 'center' },
  placeholderText: { fontSize: 17 },
});
