import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Pressable,
  Linking,
} from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { Pill } from '../../components/Pill';
import {
  BikeIcon,
  CheckCircleIcon,
  ChefIcon,
  ClockIcon,
  PhoneIcon,
  ReceiptIcon,
  TruckIcon,
} from '../../components/Icon';
import { useLiveOrder } from '../../hooks/useLiveOrder';
import { SHOP } from '../../data/shop';
import type { Order, OrderStatus } from '../../store/types';

const STEPS: { key: OrderStatus; label: string; sub: string; Icon: React.ComponentType<any> }[] = [
  { key: 'placed', label: 'Order placed', sub: 'We got it.', Icon: ReceiptIcon },
  { key: 'accepted', label: 'Accepted', sub: 'Kitchen has your order.', Icon: CheckCircleIcon },
  { key: 'preparing', label: 'In the kitchen', sub: 'Wrapping it up.', Icon: ChefIcon },
  { key: 'ready', label: 'Ready', sub: 'Packing for delivery.', Icon: CheckCircleIcon },
  { key: 'out_for_delivery', label: 'Out for delivery', sub: 'Rider heading to you.', Icon: TruckIcon },
  { key: 'delivered', label: 'Delivered', sub: 'Enjoy 🌯', Icon: CheckCircleIcon },
];

const ORDER: Record<OrderStatus, number> = {
  placed: 0,
  accepted: 1,
  preparing: 2,
  ready: 3,
  out_for_delivery: 4,
  delivered: 5,
  cancelled: -1,
};

function boundsRegion(a: { lat: number; lng: number }, b: { lat: number; lng: number }): Region {
  return {
    latitude: (a.lat + b.lat) / 2,
    longitude: (a.lng + b.lng) / 2,
    latitudeDelta: Math.max(0.02, Math.abs(a.lat - b.lat) * 1.8),
    longitudeDelta: Math.max(0.02, Math.abs(a.lng - b.lng) * 1.8),
  };
}

export function TrackingScreen({
  orderId,
  onBack,
  onUploadProof,
}: {
  orderId: string;
  onBack: () => void;
  onUploadProof?: (orderId: string, method: Order['payment'], amount: number) => void;
}) {
  const order = useLiveOrder(orderId);

  if (!order) {
    return (
      <SafeAreaView style={styles.safe}>
        <Header title="Tracking" onBack={onBack} />
        <View style={{ padding: spacing.xl }}>
          <Text style={{ color: colors.textMuted }}>Order not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentIdx = ORDER[order.status];
  const cancelled = order.status === 'cancelled';

  const destLat = order.address.lat;
  const destLng = order.address.lng;
  const showMap =
    destLat != null && destLng != null && order.status !== 'delivered' && !cancelled;
  const mapRegion: Region | undefined =
    destLat != null && destLng != null
      ? boundsRegion(SHOP.coordinates, { lat: destLat, lng: destLng })
      : undefined;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title={`Order ${order.shortCode}`} subtitle={statusBlurb(order.status)} onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: 60 }}>
        {/* ETA card */}
        <View style={styles.etaCard}>
          <View style={styles.etaIcon}>
            <ClockIcon size={28} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.etaLabel}>ESTIMATED ARRIVAL</Text>
            <Text style={styles.etaValue}>
              {cancelled ? 'Cancelled' : etaMinutes(order) + ' min'}
            </Text>
            <Text style={styles.etaSub}>{statusBlurb(order.status)}</Text>
          </View>
        </View>

        {/* Rider card */}
        {order.rider?.name && (
          <View style={styles.riderCard}>
            <View style={styles.riderAvatar}>
              <BikeIcon size={28} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Pill label="9TO9 rider" tone="primary" />
              <Text style={styles.riderName}>{order.rider.name}</Text>
              <Text style={styles.riderMeta}>
                {order.rider.vehicle ?? 'Motorbike'}
                {order.rider.plate ? ` · ${order.rider.plate}` : ''}
              </Text>
            </View>
            {order.rider.phone && (
              <Pressable
                style={styles.callBtn}
                onPress={() => Linking.openURL(`tel:${order.rider!.phone}`)}
              >
                <PhoneIcon size={20} color={colors.white} />
              </Pressable>
            )}
          </View>
        )}

        {/* Delivery map */}
        {showMap && mapRegion && (
          <View style={styles.mapCard}>
            <MapView style={styles.map} initialRegion={mapRegion} pointerEvents="none">
              <Marker
                coordinate={{ latitude: SHOP.coordinates.lat, longitude: SHOP.coordinates.lng }}
                title="9TO9 Shawarma"
                pinColor={colors.primary}
              />
              <Marker
                coordinate={{ latitude: destLat as number, longitude: destLng as number }}
                title="Your location"
              />
            </MapView>
          </View>
        )}

        {/* Timeline */}
        <View style={styles.timelineCard}>
          {STEPS.map((s, i) => {
            const done = !cancelled && i <= currentIdx;
            const active = !cancelled && i === currentIdx;
            return (
              <View key={s.key} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.dot,
                      done && { backgroundColor: colors.primary, borderColor: colors.primary },
                      active && { transform: [{ scale: 1.15 }] },
                    ]}
                  >
                    <s.Icon size={16} color={done ? colors.white : colors.textSubtle} />
                  </View>
                  {i < STEPS.length - 1 && (
                    <View
                      style={[styles.line, done && i < currentIdx && { backgroundColor: colors.primary }]}
                    />
                  )}
                </View>
                <View style={{ flex: 1, paddingBottom: spacing.lg }}>
                  <Text style={[styles.stepLabel, done && { color: colors.text }]}>{s.label}</Text>
                  <Text style={styles.stepSub}>{active ? s.sub : ''}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Order summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order summary</Text>
          {order.items.map((i) => (
            <View key={i.itemId} style={styles.sumRow}>
              <Text style={styles.sumItem}>
                {i.qty}× {i.name}
              </Text>
              <Text style={styles.sumPrice}>{ZMW(i.price * i.qty)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Delivery</Text>
            <Text style={styles.sumPrice}>{ZMW(order.deliveryFee)}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{ZMW(order.total)}</Text>
          </View>
          <Text style={styles.payMethod}>
            Paid via{' '}
            {order.payment === 'airtel'
              ? 'Airtel Money'
              : order.payment === 'mtn'
              ? 'MTN MoMo'
              : 'cash on delivery'}
          </Text>
        </View>

        {onUploadProof && order.payment !== 'cod' && order.status !== 'delivered' && !cancelled && (
          <Button
            label="Upload payment proof"
            full
            onPress={() => onUploadProof(order.id, order.payment, order.total)}
          />
        )}
        <Button
          label={`Call the shop · ${SHOP.phoneDisplay}`}
          variant="secondary"
          full
          iconLeft={<PhoneIcon size={18} color={colors.primary} />}
          onPress={() => Linking.openURL(`tel:${SHOP.phone}`)}
        />
        <Button label="Back to menu" variant="ghost" full onPress={onBack} />
      </ScrollView>
    </SafeAreaView>
  );
}

function statusBlurb(s: OrderStatus): string {
  switch (s) {
    case 'placed':
      return 'Sent to the kitchen';
    case 'accepted':
      return 'Kitchen accepted';
    case 'preparing':
      return 'Cooking now';
    case 'ready':
      return 'Ready. Rider being assigned';
    case 'out_for_delivery':
      return 'Rider heading to you';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
  }
}

function etaMinutes(o: Order): number {
  if (o.status === 'delivered') return 0;
  const elapsed = (Date.now() - o.createdAt) / 60000;
  const base = (o.prepMinutes || 12) + 18;
  return Math.max(2, Math.round(base - elapsed));
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  mapCard: {
    height: 180,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  map: { ...StyleSheet.absoluteFillObject },
  etaCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  etaIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  etaLabel: { fontSize: font.size.xs, color: colors.primaryLight, fontWeight: font.weight.bold, letterSpacing: 1 },
  etaValue: {
    fontSize: font.size.xxxl,
    color: colors.white,
    fontWeight: font.weight.black,
    letterSpacing: -0.8,
  },
  etaSub: { fontSize: font.size.sm, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  riderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  riderAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riderName: { fontSize: font.size.lg, fontWeight: font.weight.bold, color: colors.text, marginTop: 4 },
  riderMeta: { fontSize: font.size.sm, color: colors.textMuted },
  callBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timelineRow: { flexDirection: 'row', gap: spacing.md },
  timelineLeft: { alignItems: 'center', width: 32 },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    minHeight: 24,
  },
  stepLabel: {
    fontSize: font.size.md,
    fontWeight: font.weight.bold,
    color: colors.textSubtle,
  },
  stepSub: { fontSize: font.size.sm, color: colors.textMuted, marginTop: 2 },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  summaryTitle: {
    fontSize: font.size.lg,
    fontWeight: font.weight.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumItem: { fontSize: font.size.md, color: colors.text, flex: 1, marginRight: spacing.sm },
  sumPrice: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  sumLabel: { fontSize: font.size.md, color: colors.textMuted },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  totalLabel: { fontSize: font.size.lg, fontWeight: font.weight.bold, color: colors.text },
  totalValue: { fontSize: font.size.xl, fontWeight: font.weight.black, color: colors.primary },
  payMethod: { fontSize: font.size.sm, color: colors.textMuted, marginTop: spacing.sm },
});
