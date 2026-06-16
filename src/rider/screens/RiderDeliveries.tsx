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
import { BikeIcon, PinIcon } from '../../components/Icon';
import { useRiderDeliveries } from '../useRiderDeliveries';
import { DELIVERY_LABEL, deliveryTone, isFinishedDelivery } from '../deliveryStatus';
import type { DeliveryWithOrder } from '../../types/database';

export function RiderDeliveries({ onOpen }: { onOpen: (id: string) => void }) {
  const { deliveries, loading } = useRiderDeliveries();
  const active = deliveries.filter((d) => !isFinishedDelivery(d.status));
  const newOnes = active.filter((d) => d.status === 'assigned');
  const inProgress = active.filter((d) => d.status !== 'assigned');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Deliveries</Text>
        <Pill label={`${active.length} active`} tone="primary" />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : active.length === 0 ? (
        <Empty
          icon={<BikeIcon size={32} color={colors.primary} />}
          title="No deliveries right now"
          subtitle="New assignments from the kitchen appear here in real time."
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 24 }}>
          {newOnes.length > 0 && (
            <Group title="New assignments" count={newOnes.length}>
              {newOnes.map((d) => (
                <DeliveryCard key={d.id} delivery={d} onPress={() => onOpen(d.id)} />
              ))}
            </Group>
          )}
          {inProgress.length > 0 && (
            <Group title="In progress" count={inProgress.length}>
              {inProgress.map((d) => (
                <DeliveryCard key={d.id} delivery={d} onPress={() => onOpen(d.id)} />
              ))}
            </Group>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function Group({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <View style={styles.groupHeader}>
        <Text style={styles.groupTitle}>{title}</Text>
        <Pill label={`${count}`} tone="neutral" />
      </View>
      <View style={{ gap: spacing.md }}>{children}</View>
    </View>
  );
}

function DeliveryCard({ delivery, onPress }: { delivery: DeliveryWithOrder; onPress: () => void }) {
  const o = delivery.order;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.99 }] }]}
    >
      <View style={styles.cardTop}>
        <Text style={styles.code}>#{o.short_code}</Text>
        <Pill label={DELIVERY_LABEL[delivery.status]} tone={deliveryTone(delivery.status)} />
      </View>
      <View style={styles.addrRow}>
        <PinIcon size={16} color={colors.primary} />
        <Text style={styles.addr} numberOfLines={1}>
          {o.delivery_address}
        </Text>
      </View>
      <View style={styles.cardBottom}>
        <Text style={styles.customer}>{o.customer_name}</Text>
        <Text style={styles.total}>
          {ZMW(Number(o.total))}
          {o.payment_method === 'cod' ? ' | COD' : ' | Paid'}
        </Text>
      </View>
    </Pressable>
  );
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
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  code: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.text },
  addrRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addr: { flex: 1, fontSize: font.size.sm, color: colors.textMuted },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  customer: { fontSize: font.size.sm, color: colors.text, fontWeight: font.weight.semibold },
  total: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.primary },
});
