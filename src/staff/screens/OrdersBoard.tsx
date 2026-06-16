import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Pill } from '../../components/Pill';
import { Empty } from '../../components/Empty';
import { ChefIcon } from '../../components/Icon';
import { useStaffOrders } from '../useStaffOrders';
import { STATUS_LABEL, statusTone } from '../orderStatus';
import type { OrderRow, OrderStatus } from '../../types/database';

const GROUPS: { title: string; statuses: OrderStatus[] }[] = [
  { title: 'New', statuses: ['placed'] },
  { title: 'Accepted', statuses: ['accepted'] },
  { title: 'Preparing', statuses: ['preparing'] },
  { title: 'Ready', statuses: ['ready'] },
  { title: 'Out for delivery', statuses: ['out_for_delivery'] },
];

export function OrdersBoard({ onOpenOrder }: { onOpenOrder: (id: string) => void }) {
  const { orders, loading } = useStaffOrders();
  const live = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Orders</Text>
        <Pill label={`${live.length} live`} tone="primary" />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : live.length === 0 ? (
        <Empty
          icon={<ChefIcon size={32} color={colors.primary} />}
          title="No live orders"
          subtitle="New orders appear here in real time."
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 24 }}>
          {GROUPS.map((group) => {
            const items = live.filter((o) => group.statuses.includes(o.status));
            if (items.length === 0) return null;
            return (
              <View key={group.title} style={styles.group}>
                <View style={styles.groupHeader}>
                  <Text style={styles.groupTitle}>{group.title}</Text>
                  <Pill label={`${items.length}`} tone="neutral" />
                </View>
                <View style={{ gap: spacing.md }}>
                  {items.map((order) => (
                    <OrderCard key={order.id} order={order} onPress={() => onOpenOrder(order.id)} />
                  ))}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function OrderCard({ order, onPress }: { order: OrderRow; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.99 }] }]}
    >
      <View style={[styles.accent, { backgroundColor: toneColor(order.status) }]} />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={styles.cardTop}>
          <Text style={styles.code}>#{order.short_code}</Text>
          <Pill label={STATUS_LABEL[order.status]} tone={statusTone(order.status)} />
        </View>
        <Text style={styles.customer}>
          {order.customer_name} · {order.customer_phone}
        </Text>
        <Text style={styles.meta}>
          {relativeTime(order.created_at)} ·{' '}
          {order.payment_method === 'airtel'
            ? 'Airtel Money'
            : order.payment_method === 'mtn'
            ? 'MTN MoMo'
            : 'Cash'}
        </Text>
      </View>
      <Text style={styles.total}>{ZMW(Number(order.total))}</Text>
    </Pressable>
  );
}

function toneColor(status: OrderStatus): string {
  if (status === 'placed') return colors.warning;
  if (status === 'preparing') return colors.primary;
  if (status === 'ready' || status === 'out_for_delivery') return colors.success;
  return colors.textSubtle;
}

function relativeTime(iso: string): string {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: { fontSize: font.size.xxl, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.5 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  group: { marginBottom: spacing.xl },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  groupTitle: { fontSize: font.size.lg, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.3 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    paddingLeft: spacing.md,
  },
  accent: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  code: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.text },
  customer: { fontSize: font.size.sm, color: colors.text, fontWeight: font.weight.semibold },
  meta: { fontSize: font.size.xs, color: colors.textMuted },
  total: { fontSize: font.size.lg, fontWeight: font.weight.black, color: colors.primary },
});
