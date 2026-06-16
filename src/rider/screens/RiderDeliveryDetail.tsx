import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Linking,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { Pill } from '../../components/Pill';
import { PhoneIcon, PinIcon, TargetIcon, BikeIcon } from '../../components/Icon';
import { useRiderDeliveries } from '../useRiderDeliveries';
import { useRiderTracking } from '../useRiderTracking';
import { updateDeliveryStatus } from '../../services/deliveries';
import {
  DELIVERY_LABEL,
  nextDelivery,
  deliveryCta,
  isActiveDelivery,
  isFinishedDelivery,
} from '../deliveryStatus';

export function RiderDeliveryDetail({ deliveryId, onBack }: { deliveryId: string; onBack: () => void }) {
  const { deliveries, reload } = useRiderDeliveries();
  const delivery = deliveries.find((d) => d.id === deliveryId);
  const [busy, setBusy] = useState(false);

  // GPS runs only while this delivery is active.
  useRiderTracking(delivery ? isActiveDelivery(delivery.status) : false);

  if (!delivery) {
    return (
      <SafeAreaView style={styles.safe}>
        <Header title="Delivery" onBack={onBack} />
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const o = delivery.order;
  const dest =
    o.delivery_lat != null && o.delivery_lng != null
      ? { lat: o.delivery_lat, lng: o.delivery_lng }
      : null;
  const region: Region | undefined = dest
    ? { latitude: dest.lat, longitude: dest.lng, latitudeDelta: 0.03, longitudeDelta: 0.03 }
    : undefined;

  const next = nextDelivery(delivery.status);

  const advance = async () => {
    if (!next) return;
    setBusy(true);
    await updateDeliveryStatus(delivery.id, next);
    await reload();
    setBusy(false);
  };

  const reportProblem = () => {
    Alert.alert('Can not deliver?', 'Mark this delivery as failed and notify the shop.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Mark failed',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          await updateDeliveryStatus(delivery.id, 'failed');
          await reload();
          setBusy(false);
        },
      },
    ]);
  };

  const navigate = () => {
    if (!dest) return;
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title={`#${o.short_code}`} subtitle={DELIVERY_LABEL[delivery.status]} onBack={onBack} />

      {region && (
        <View style={styles.mapWrap}>
          <MapView style={StyleSheet.absoluteFill} initialRegion={region} showsUserLocation>
            <Marker coordinate={{ latitude: dest!.lat, longitude: dest!.lng }} title={o.customer_name} />
          </MapView>
        </View>
      )}

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: 160 }}>
        <View style={styles.statusHero}>
          <View style={styles.statusIcon}>
            <BikeIcon size={28} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Pill label="DELIVERY" tone="primary" />
            <Text style={styles.statusText}>{DELIVERY_LABEL[delivery.status]}</Text>
          </View>
        </View>

        <Card title="Drop-off">
          <View style={styles.addrRow}>
            <PinIcon size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.addrText}>{o.delivery_address}</Text>
              {o.notes ? <Text style={styles.addrNotes}>Notes: {o.notes}</Text> : null}
            </View>
          </View>
          {dest && (
            <Button
              label="Navigate"
              variant="secondary"
              full
              iconLeft={<TargetIcon size={18} color={colors.primary} />}
              onPress={navigate}
            />
          )}
        </Card>

        <Card title="Customer">
          <Row label="Name" value={o.customer_name} />
          <Row
            label="Phone"
            value={o.customer_phone}
            action={
              <Button
                label="Call"
                size="sm"
                variant="secondary"
                iconLeft={<PhoneIcon size={14} color={colors.primary} />}
                onPress={() => Linking.openURL(`tel:${o.customer_phone}`)}
              />
            }
          />
        </Card>

        <Card title="Payment">
          <Row label="Order total" value={ZMW(Number(o.total))} bold />
          <Text style={styles.payNote}>
            {o.payment_method === 'cod'
              ? 'Cash on delivery: collect ' + ZMW(Number(o.total)) + ' from the customer.'
              : o.payment_method === 'airtel'
              ? 'Paid by Airtel Money.'
              : 'Paid by MTN MoMo.'}
          </Text>
        </Card>
      </ScrollView>

      {!isFinishedDelivery(delivery.status) && (
        <View style={styles.footer}>
          {busy ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              {next && <Button label={deliveryCta(delivery.status)} full size="lg" onPress={advance} />}
              <Button label="Can not deliver" variant="ghost" full onPress={reportProblem} />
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
  mapWrap: { height: 200, backgroundColor: colors.primarySoft },
  statusHero: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  statusIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: { color: colors.white, fontSize: font.size.xl, fontWeight: font.weight.black, marginTop: 4 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: { fontSize: font.size.lg, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.3 },
  addrRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  addrText: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  addrNotes: { fontSize: font.size.sm, color: colors.textMuted, marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: font.size.md, color: colors.textMuted },
  rowValue: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  payNote: { fontSize: font.size.sm, color: colors.textMuted, lineHeight: 20 },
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
