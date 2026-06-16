import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../theme/theme';
import { MinusIcon, PlusIcon } from './Icon';

export function QtyStepper({
  value,
  onChange,
  min = 0,
  max = 99,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        style={styles.btn}
        hitSlop={6}
      >
        <MinusIcon size={18} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        style={[styles.btn, { backgroundColor: colors.primary }]}
        hitSlop={6}
      >
        <PlusIcon size={18} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    padding: 4,
  },
  btn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: font.size.lg,
    fontWeight: font.weight.bold,
    color: colors.text,
  },
});
