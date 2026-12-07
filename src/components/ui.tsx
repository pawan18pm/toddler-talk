import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { colors, radius, size, type } from '@/theme/theme';

/** Text in one of the Version 2 type styles. */
export function AppText({
  variant = 'body',
  color = colors.ink,
  style,
  children,
  ...rest
}: {
  variant?: keyof typeof type;
  color?: string;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
  accessibilityRole?: 'header' | 'text';
  numberOfLines?: number;
}) {
  return (
    <Text style={[type[variant], { color }, style]} {...rest}>
      {children}
    </Text>
  );
}

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  disabled?: boolean;
};

/** Pill buttons: primary (Ink), secondary (White), ghost (no fill). */
export function Button({ label, onPress, variant = 'primary', icon, style, accessibilityLabel, disabled }: ButtonProps) {
  const fg = variant === 'primary' ? colors.white : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && { backgroundColor: colors.ink },
        variant === 'secondary' && { backgroundColor: colors.white },
        variant === 'ghost' && { backgroundColor: 'transparent', height: size.buttonSmall },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      {icon}
      <Text style={[type.button, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** Round icon-only button. Always give it an accessibilityLabel. */
export function IconButton({
  accessibilityLabel,
  onPress,
  children,
  diameter = size.iconButton,
  backgroundColor = colors.white,
  outlined = false,
  style,
}: {
  accessibilityLabel: string;
  onPress?: () => void;
  children: ReactNode;
  diameter?: number;
  backgroundColor?: string;
  outlined?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor,
          alignItems: 'center',
          justifyContent: 'center',
        },
        outlined && { borderWidth: 2, borderColor: colors.ink },
        pressed && styles.pressed,
        style,
      ]}>
      {children}
    </Pressable>
  );
}

/** Small pill label, e.g. "Imagination with Tri" or "Age 3". */
export function Chip({ label, tone = 'white' }: { label: string; tone?: 'white' | 'ink' }) {
  const dark = tone === 'ink';
  return (
    <View style={[styles.chip, { backgroundColor: dark ? colors.ink : colors.white }]}>
      <Text style={[type.chip, { color: dark ? colors.white : colors.ink }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    height: size.button,
    borderRadius: radius.pill,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  chip: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
  },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
});
