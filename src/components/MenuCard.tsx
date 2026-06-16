import React from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { colors, font, radius, spacing, shadow, ZMW } from '../theme/theme';
import type { MenuItem } from '../data/menu';
import { Pill } from './Pill';
import { ClockIcon, FlameDotIcon, PlusIcon, HeartIcon, HeartFilledIcon } from './Icon';

export function MenuCard({
  item,
  onPress,
  onAdd,
  outOfStock,
  isFavorite,
  onToggleFavorite,
}: {
  item: MenuItem;
  onPress?: () => void;
  onAdd?: () => void;
  outOfStock?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
        {outOfStock && (
          <View style={styles.outOverlay}>
            <Text style={styles.outText}>Out of stock</Text>
          </View>
        )}
        {item.tags?.includes('bestseller') && !outOfStock && (
          <View style={styles.badge}>
            <Pill label="Bestseller" tone="primary" />
          </View>
        )}
        {onToggleFavorite && (
          <Pressable
            onPress={onToggleFavorite}
            style={styles.favBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isFavorite ? (
              <HeartFilledIcon size={20} color={colors.primary} />
            ) : (
              <HeartIcon size={20} color={colors.white} />
            )}
          </Pressable>
        )}
      </View>
      <View style={styles.body}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.desc} numberOfLines={2}>
            {item.description}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.meta}>
              <ClockIcon size={13} />
              <Text style={styles.metaText}>{item.prepMinutes} min</Text>
            </View>
            {item.spice ? (
              <View style={styles.meta}>
                {Array.from({ length: item.spice }).map((_, i) => (
                  <FlameDotIcon key={i} size={12} />
                ))}
              </View>
            ) : null}
            {item.tags?.includes('veg') && <Pill label="Veg" tone="success" />}
          </View>
        </View>
        <View style={styles.priceCol}>
          <Text style={styles.price}>{ZMW(item.price)}</Text>
          {onAdd && !outOfStock && (
            <Pressable onPress={onAdd} style={styles.addBtn} hitSlop={6}>
              <PlusIcon size={18} />
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.card,
  },
  imageWrap: {
    width: '100%',
    height: 150,
    backgroundColor: colors.primarySoft,
  },
  image: { width: '100%', height: '100%' },
  outOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(26, 18, 9, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outText: {
    color: colors.white,
    fontWeight: font.weight.bold,
    fontSize: font.size.md,
    letterSpacing: 0.5,
  },
  badge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
  },
  favBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(26, 18, 9, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.md,
  },
  name: {
    fontSize: font.size.lg,
    fontWeight: font.weight.bold,
    color: colors.text,
    marginBottom: 2,
  },
  desc: {
    fontSize: font.size.sm,
    color: colors.textMuted,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: {
    fontSize: font.size.xs,
    color: colors.textMuted,
    fontWeight: font.weight.semibold,
  },
  priceCol: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  price: {
    fontSize: font.size.lg,
    fontWeight: font.weight.black,
    color: colors.primary,
  },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
