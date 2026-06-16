import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Header } from '../../components/Header';
import { PaymentVerifyCard } from '../PaymentVerifyCard';
import { Button } from '../../components/Button';
import { Pill } from '../../components/Pill';
import { PhoneIcon, PinIcon, BikeIcon } from '../../components/Icon';
import { useAuth } from '../../store/auth';
import { isManagerRole } from '../roles';
import { STATUS_LABEL, statusTone, nextStatus, ctaLabel } from '../orderStatus';
import { getOrder, listOrderItems, assignRider } from '../../services/orders';
import { changeOrderStatus } from '../../offline/staffActions';
import { getCachedOrders } from '../../offline/staffCache';
import type { OrderRow, OrderItemRow } from '../../types/database';

export function StaffOrderDetail({ orderId, onBack }: { orderId: string; onBack: () => void }) {
  const role = useAuth((s) => s.profile?.role ?? 'staff');
  const manager = isManagerRole(role);

  const [order, setOrder] = useState<OrderRow | null>(null);
  const [items, setItems] = useState<OrderItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');

  const load = useCallback(async () => {
    const [o, its] = await Promise.all([getOrder(orderId), listOrderItems(orderId)]);
    // Offline: the remote fetch returns null, so fall back to the cached order.
    const resolved = o ?? (await getCachedOrders())?.find((x) => x.id === orderId) ?? null;
    setOrder(resolved);
    setItems(its);
    setLoading(false);
  }, [orderId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <Header title="Order" onBack={onBack} />
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.safe}>
        <Header title="Order" onBack={onBack} />
        <View style={styles.center}>
          <Text style={{ color: colors.textMuted }}>Order not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const next = nextStatus(order.status);

  const advance = async () => {
    if (!next) return;
    setBusy(true);
    await changeOrderStatus(order.id, next);
    await load();
    setBusy(false);
  };

  const reject = () => {
    Alert.alert('Reject order?', 'The customer will be notified.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          await changeOrderStatus(order.id, 'cancelled');
          await load();
          setBusy(false);
        },
      },
    ]);
  };

  const assign = async () => {
    if (!riderName.trim()) {
      Alert.alert('Rider name needed', 'Enter the rider name to assign.');
      return;
    }
    setBusy(true);
    await assignRider(order.id, {
      rider_name: riderName.trim(),
      rider_phone: riderPhone.trim() || null,
    });
    await load();
    setBusy(false);
    setRiderName('');
    setRiderPhone('');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header
        title={`#${order.short_code}`}
        subtitle={new Date(order.created_at).toLocaleString()}
        onBack={onBack}
      />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: 160 }}>
        <View style={styles.statusHero}>
          <Pill label="STATUS" tone="primary" />
          <Text style={styles.statusText}>{STATUS_LABEL[order.status]}</Text>
        </View>

        <Card title="Customer">
          <Row
            label="Name"
            value={order.customer_name}
            action={
              <Button
                label="Call"
                size="sm"
                variant="secondary"
                iconLeft={<PhoneIcon size={14} color={colors.primary} />}
                onPress={() => Linking.openURL(`tel:${order.customer_phone}`)}
              />
            }
          />
          <Row label="Phone" value={order.customer_phone} />
        </Card>

        <Card title="Delivery">
          <View style={styles.addrRow}>
            <PinIcon size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.addrText}>{order.delivery_address}</Text>
              {order.notes ? <Text style={styles.addrNotes}>Notes: {order.notes}</Text> : null}
            </View>
          </View>
        </Card>

        <Card title="Items">
          {items.map((i) => (
            <View key={i.id} style={styles.itemRow}>
              <Text style={styles.itemQty}>{i.quantity}x</Text>
              <Text style={styles.itemName}>{i.item_name}</Text>
              <Text style={styles.itemPrice}>{ZMW(Number(i.price) * i.quantity)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <Row label="Subtotal" value={ZMW(Number(order.subtotal))} />
          {Number(order.discount) > 0 && (
            <Row label="Discount" value={`-${ZMW(Number(order.discount))}`} />
          )}
          <Row label="Delivery" value={ZMW(Number(order.delivery_fee))} />
          <Row label="Total" value={ZMW(Number(order.total))} bold />
          <Text style={styles.payment}>
            {order.payment_method === 'airtel'
              ? 'Airtel Money'
              : order.payment_method === 'mtn'
              ? 'MTN MoMo'
              : 'Cash on delivery'}
            {' · '}
            {order.payment_status}
          </Text>
        </Card>

        <PaymentVerifyCard orderId={order.id} onChanged={load} />

        {order.rider_name ? (
          <Card title="Rider">
            <Row label="Name" value={order.rider_name} />
            {order.rider_phone ? <Row label="Phone" value={order.rider_phone} /> : null}
          </Card>
        ) : manager && (order.status === 'ready' || order.status === 'out_for_delivery') ? (
          <Card title="Assign rider">
            <TextInput
              value={riderName}
              onChangeText={setRiderName}
              placeholder="Rider name"
              placeholderTextColor={colors.textSubtle}
              style={styles.input}
            />
            <TextInput
              value={riderPhone}
              onChangeText={setRiderPhone}
              placeholder="Rider phone (optional)"
              placeholderTextColor={colors.textSubtle}
              keyboardType="phone-pad"
              style={styles.input}
            />
            <Button
              label="Assign rider"
              full
              iconLeft={<BikeIcon size={18} color={colors.white} />}
              onPress={assign}
            />
          </Card>
        ) : null}
      </ScrollView>

      {next && (
        <View style={styles.footer}>
          {busy ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Button label={ctaLabel(order.status)} full size="lg" onPress={advance} />
              {order.status === 'placed' && (
                <Button label="Reject order" variant="ghost" full onPress={reject} />
              )}
            </>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={{ gap: spacing.sm }}>{children}</View>
    </View>
  );
}

function Row({
  label,
  value,
  action,
  bold,
}: {
  label: string;
  value: string;
  action?: React.ReactNode;
  bold?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Text style={[styles.rowValue, bold && { fontWeight: font.weight.black, color: colors.primary, fontSize: font.size.lg }]}>
          {value}
        </Text>
        {action}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  statusHero: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  statusText: { color: colors.white, fontSize: font.size.xxl, fontWeight: font.weight.black, letterSpacing: -0.4 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTitle: { fontSize: font.size.lg, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.3, marginBottom: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: font.size.md, color: colors.textMuted },
  rowValue: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  addrRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  addrText: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  addrNotes: { fontSize: font.size.sm, color: colors.textMuted, marginTop: 4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  itemQty: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.primary, width: 32 },
  itemName: { flex: 1, fontSize: font.size.md, color: colors.text },
  itemPrice: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  payment: { fontSize: font.size.sm, color: colors.textMuted, marginTop: spacing.sm, textTransform: 'capitalize' },
  input: {
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 48,
    fontSize: font.size.md,
    color: colors.text,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
});
