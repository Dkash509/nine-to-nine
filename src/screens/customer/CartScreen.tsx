import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  SafeAreaView,
  StatusBar,
  Pressable,
} from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { QtyStepper } from '../../components/QtyStepper';
import { CartIcon, TrashIcon } from '../../components/Icon';
import { Empty } from '../../components/Empty';
import { useCart } from '../../store/cart';

const DELIVERY_FEE = 25;

export function CartScreen({
  onBack,
  onCheckout,
  onBrowse,
}: {
  onBack: () => void;
  onCheckout: () => void;
  onBrowse: () => void;
}) {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = useCart((s) => s.subtotal());

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Your cart" subtitle={`${items.length} item${items.length === 1 ? '' : 's'}`} onBack={onBack} />
      {items.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Empty
            icon={<CartIcon size={32} color={colors.primary} />}
            title="Your cart is empty"
            subtitle="Pick a shawarma or platter to get started."
          />
          <View style={{ paddingHorizontal: spacing.xl }}>
            <Button label="Browse menu" full onPress={onBrowse} />
          </View>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: 220 }}>
            {items.map((i) => (
              <View key={i.itemId} style={styles.row}>
                <Image source={{ uri: i.image }} style={styles.thumb} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.name} numberOfLines={1}>
                    {i.name}
                  </Text>
                  <Text style={styles.price}>{ZMW(i.price)} each</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: 4 }}>
                    <QtyStepper value={i.qty} onChange={(n) => setQty(i.itemId, n)} min={0} />
                    <Pressable onPress={() => remove(i.itemId)} hitSlop={6}>
                      <TrashIcon size={20} />
                    </Pressable>
                  </View>
                </View>
                <Text style={styles.lineTotal}>{ZMW(i.price * i.qty)}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>{ZMW(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Express delivery</Text>
              <Text style={styles.summaryValue}>{ZMW(DELIVERY_FEE)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{ZMW(subtotal + DELIVERY_FEE)}</Text>
            </View>
            <Button label="Continue to checkout" size="lg" full onPress={onCheckout} style={{ marginTop: spacing.md }} />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  row: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    alignItems: 'center',
  },
  thumb: {
    width: 70,
    height: 70,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  name: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.text },
  price: { fontSize: font.size.sm, color: colors.textMuted },
  lineTotal: {
    fontSize: font.size.md,
    fontWeight: font.weight.black,
    color: colors.primary,
  },
  summary: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: { fontSize: font.size.md, color: colors.textMuted },
  summaryValue: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },
  totalLabel: { fontSize: font.size.lg, fontWeight: font.weight.bold, color: colors.text },
  totalValue: {
    fontSize: font.size.xxl,
    fontWeight: font.weight.black,
    color: colors.primary,
    letterSpacing: -0.4,
  },
});
