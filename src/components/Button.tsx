import React from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, View, ViewStyle } from 'react-native';
import { colors, radius, spacing, font, shadow } from '../theme/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  style?: ViewStyle;
  full?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled,
  loading,
  iconLeft,
  iconRight,
  style,
  full,
}: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        sizeStyles[size],
        variantStyles[variant].base,
        full && { alignSelf: 'stretch' },
        pressed && !isDisabled && { opacity: 0.85, transform: [{ scale: 0.985 }] },
        isDisabled && { opacity: 0.5 },
        variant === 'primary' && shadow.card,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyles[variant].textColor} />
      ) : (
        <View style={styles.row}>
          {iconLeft}
          <Text
            style={[
              styles.label,
              { color: variantStyles[variant].textColor, fontSize: labelSize[size] },
            ]}
          >
            {label}
          </Text>
          {iconRight}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontWeight: font.weight.bold,
    letterSpacing: 0.2,
  },
});

const sizeStyles: Record<Size, ViewStyle> = {
  sm: { paddingHorizontal: spacing.lg, height: 38 },
  md: { paddingHorizontal: spacing.xl, height: 48 },
  lg: { paddingHorizontal: spacing.xl, height: 56 },
};

const labelSize: Record<Size, number> = {
  sm: font.size.sm,
  md: font.size.md,
  lg: font.size.lg,
};

const variantStyles: Record<Variant, { base: ViewStyle; textColor: string }> = {
  primary: {
    base: { backgroundColor: colors.primary },
    textColor: colors.white,
  },
  secondary: {
    base: { backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primary },
    textColor: colors.primary,
  },
  ghost: {
    base: { backgroundColor: 'transparent' },
    textColor: colors.primary,
  },
  danger: {
    base: { backgroundColor: colors.danger },
    textColor: colors.white,
  },
};
