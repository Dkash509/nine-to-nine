import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { colors, font, radius, spacing, shadow, ZMW } from '../../theme/theme';
import { MENU } from '../../data/menu';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { QtyStepper } from '../../components/QtyStepper';
import { Pill } from '../../components/Pill';
import { ClockIcon, FireIcon, FlameDotIcon, PlusIcon } from '../../components/Icon';
import { useCart } from '../../store/cart';

export function ItemDetailScreen({
  itemId,
  onBack,
  onAdded,
}: {
  itemId: string;
  onBack: () => void;
  onAdded: () => void;
}) {
  const item = MENU.find((m) => m.id === itemId)!;
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);

  if (!item) return null;
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="" onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingBottom: 160 }}>
        <View style={styles.imageWrap}>
          <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
        </View>
        <View style={styles.body}>
          <View style={styles.tagsRow}>
            {item.tags?.map((t) => (
              <Pill key={t} label={t} tone={t === 'veg' ? 'success' : 'primary'} />
            ))}
            {item.spice === 3 && (
              <Pill
                label="Spicy"
                tone="danger"
                iconLeft={<FireIcon size={12} color="#A02A18" />}
              />
            )}
          </View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.desc}>{item.description}</Text>

          <View style={styles.metaCard}>
            <View style={styles.metaCol}>
              <ClockIcon size={20} color={colors.primary} />
              <Text style={styles.metaLabel}>Prep time</Text>
              <Text style={styles.metaValue}>{item.prepMinutes} min</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaCol}>
              <View style={{ flexDirection: 'row', gap: 2 }}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <FlameDotIcon
                    key={i}
                    size={18}
                    color={i < (item.spice ?? 0) ? colors.warning : colors.border}
                  />
                ))}
              </View>
              <Text style={styles.metaLabel}>Spice level</Text>
              <Text style={styles.metaValue}>
                {['Mild', 'Medium', 'Hot'][((item.spice ?? 1) - 1) as 0 | 1 | 2]}
              </Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaCol}>
              <Text style={styles.priceBig}>{ZMW(item.price)}</Text>
              <Text style={styles.metaLabel}>Per item</Text>
              <Text style={styles.metaValue}>incl. tax</Text>
            </View>
          </View>

          <Text style={styles.sectionLabel}>Quantity</Text>
          <View style={styles.qtyRow}>
            <QtyStepper value={qty} onChange={setQty} min={1} />
            <Text style={styles.qtyTotal}>{ZMW(item.price * qty)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={`Add ${qty} to cart`}
          size="lg"
          full
          iconLeft={<PlusIcon size={20} />}
          onPress={() => {
            add(item.id, qty);
            onAdded();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  imageWrap: {
    marginHorizontal: spacing.lg,
    height: 260,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadow.card,
  },
  image: { width: '100%', height: '100%' },
  body: { padding: spacing.lg, gap: spacing.md },
  tagsRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  name: {
    fontSize: font.size.xxxl,
    fontWeight: font.weight.black,
    color: colors.text,
    letterSpacing: -0.8,
    lineHeight: 38,
  },
  desc: {
    fontSize: font.size.md,
    color: colors.textMuted,
    lineHeight: 22,
  },
  metaCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  metaCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  metaDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.sm,
  },
  metaLabel: {
    fontSize: font.size.xs,
    color: colors.textMuted,
    fontWeight: font.weight.semibold,
    marginTop: 4,
  },
  metaValue: {
    fontSize: font.size.sm,
    color: colors.text,
    fontWeight: font.weight.bold,
  },
  priceBig: {
    fontSize: font.size.xl,
    fontWeight: font.weight.black,
    color: colors.primary,
  },
  sectionLabel: {
    fontSize: font.size.md,
    fontWeight: font.weight.bold,
    color: colors.text,
    marginTop: spacing.md,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyTotal: {
    fontSize: font.size.xxl,
    fontWeight: font.weight.black,
    color: colors.text,
    letterSpacing: -0.4,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
});
