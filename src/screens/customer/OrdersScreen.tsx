import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Pill } from '../../components/Pill';
import { Empty } from '../../components/Empty';
import { ReceiptIcon, RepeatIcon } from '../../components/Icon';
import { useMyOrders } from '../../hooks/useMyOrders';
import { useCart } from '../../store/cart';
import type { OrderStatus } from '../../store/types';

export function OrdersScreen({
  onBack,
  onOpen,
  onReorder,
}: {
  onBack: () => void;
  onOpen: (id: string) => void;
  onReorder: () => void;
}) {
  const orders = useMyOrders();
  const addMany = useCart((s) => s.addMany);

  const reorder = (entries: { itemId: string; qty: number }[]) => {
    addMany(entries);
    onReorder();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="My orders" subtitle={`${orders.length} total`} onBack={onBack} />
      {orders.length === 0 ? (
        <Empty
          icon={<ReceiptIcon size={32} color={colors.primary} />}
          title="No orders yet"
          subtitle="Place an order to see it here."
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Pressable
                onPress={() => onOpen(item.id)}
                style={({ pressed }) => [styles.rowMain, pressed && { opacity: 0.9 }]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                    <Text style={styles.code}>#{item.shortCode}</Text>
                    <Pill label={statusLabel(item.status)} tone={statusTone(item.status)} />
                  </View>
                  <Text style={styles.items} numberOfLines={1}>
                    {item.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                  </Text>
                  <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
                </View>
                <Text style={styles.total}>{ZMW(item.total)}</Text>
              </Pressable>
              <Pressable
                onPress={() => reorder(item.items.map((i) => ({ itemId: i.itemId, qty: i.qty })))}
                style={({ pressed }) => [styles.reorderBtn, pressed && { opacity: 0.85 }]}
                accessibilityRole="button"
                accessibilityLabel="Reorder this order"
              >
                <RepeatIcon size={18} color={colors.primary} />
                <Text style={styles.reorderText}>Reorder</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

function statusLabel(s: OrderStatus): string {
  return {
    placed: 'Placed',
    accepted: 'Accepted',
    preparing: 'Preparing',
    ready: 'Ready',
    out_for_delivery: 'On the way',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  }[s];
}

function statusTone(s: OrderStatus): 'primary' | 'success' | 'warning' | 'neutral' | 'danger' {
  if (s === 'delivered') return 'success';
  if (s === 'cancelled') return 'danger';
  if (s === 'out_for_delivery') return 'primary';
  return 'warning';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  rowMain: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
    alignItems: 'center',
  },
  reorderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
  },
  reorderText: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.primary },
  code: {
    fontSize: font.size.md,
    fontWeight: font.weight.black,
    color: colors.text,
  },
  items: { fontSize: font.size.sm, color: colors.textMuted },
  date: { fontSize: font.size.xs, color: colors.textSubtle, marginTop: 2 },
  total: {
    fontSize: font.size.lg,
    fontWeight: font.weight.black,
    color: colors.primary,
  },
});
