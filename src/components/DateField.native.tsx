import { TextInput } from 'react-native';

import { colors, fonts } from '@/theme/theme';

/**
 * Birthday field, Android placeholder until the APK (bonus slice): typed as
 * YYYY-MM-DD. The website version uses the phone's own date picker.
 */
export function DateField({
  value,
  onChange,
  accessibilityLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  min?: string;
  max?: string;
  accessibilityLabel: string;
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder="YYYY-MM-DD"
      placeholderTextColor={colors.muted}
      accessibilityLabel={accessibilityLabel}
      style={{
        height: 54,
        borderRadius: 18,
        backgroundColor: colors.white,
        paddingHorizontal: 16,
        fontFamily: fonts.text700,
        fontSize: 17,
        color: colors.ink,
      }}
    />
  );
}
