import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Pill } from '../../components/Pill';
import { Empty } from '../../components/Empty';
import { ReceiptIcon } from '../../components/Icon';
import { useRiderDeliveries } from '../useRiderDeliveries';
import { DELIVERY_LABEL, deliveryTone, isFinishedDelivery } from '../deliveryStatus';

export function RiderHistory() {
  const { deliveries } = useRiderDeliveries();
  const history = deliveries.filter((d) => isFinishedDelivery(d.status));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <Pill label={`${history.length}`} tone="neutral" />
      </View>

      {history.length === 0 ? (
        <Empty
          icon={<ReceiptIcon size={32} color={colors.primary} />}
          title="No past deliveries"
          subtitle="Completed deliveries show up here."
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}>
          {history.map((d) => (
            <View key={d.id} style={styles.row}>
              <View style={{ flex: 1 }}>
                <View style={styles.rowTop}>
                  <Text style={styles.code}>#{d.order.short_code}</Text>
                  <Pill label={DELIVERY_LABEL[d.status]} tone={deliveryTone(d.status)} />
                </View>
                <Text style={styles.addr} numberOfLines={1}>
                  {d.order.delivery_address}
                </Text>
                {d.delivered_at && (
                  <Text style={styles.time}>{new Date(d.delivered_at).toLocaleString()}</Text>
                )}
              </View>
              <Text style={styles.total}>{ZMW(Number(d.order.total))}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  code: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.text },
  addr: { fontSize: font.size.sm, color: colors.textMuted, marginTop: 2 },
  time: { fontSize: font.size.xs, color: colors.textSubtle, marginTop: 2 },
  total: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.primary },
});
