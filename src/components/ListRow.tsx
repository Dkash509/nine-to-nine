import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../theme/theme';
import { ChevronRightIcon } from './Icon';

// Reusable settings/list row: leading icon, title, optional subtitle, and a
// trailing element (defaults to a chevron when the row is pressable).
export function ListRow({
  icon,
  title,
  subtitle,
  right,
  onPress,
  danger,
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
}) {
  const trailing =
    right !== undefined ? right : onPress ? <ChevronRightIcon size={20} /> : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && onPress ? styles.pressed : null]}
    >
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, danger && { color: colors.danger }]}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 60,
  },
  pressed: { backgroundColor: colors.primarySoft },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: font.size.md, fontWeight: font.weight.semibold, color: colors.text },
  subtitle: { fontSize: font.size.sm, color: colors.textMuted, marginTop: 2 },
});
