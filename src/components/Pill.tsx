import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, font, radius, spacing } from '../theme/theme';

type Tone = 'primary' | 'success' | 'warning' | 'neutral' | 'danger';

export function Pill({
  label,
  tone = 'neutral',
  iconLeft,
  style,
}: {
  label: string;
  tone?: Tone;
  iconLeft?: React.ReactNode;
  style?: ViewStyle;
}) {
  const t = toneMap[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }, style]}>
      {iconLeft}
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const toneMap: Record<Tone, { bg: string; fg: string }> = {
  primary: { bg: colors.primaryLight, fg: colors.primaryDark },
  success: { bg: '#E1F7EC', fg: '#0F7A4A' },
  warning: { bg: '#FFF3D6', fg: '#9A6700' },
  neutral: { bg: '#F1ECE5', fg: colors.text },
  danger: { bg: '#FBE5E0', fg: '#A02A18' },
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: font.size.xs,
    fontWeight: font.weight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
