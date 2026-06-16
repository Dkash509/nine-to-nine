import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Pill } from '../../components/Pill';
import { Empty } from '../../components/Empty';
import { BellIcon, ReceiptIcon, SidesIcon } from '../../components/Icon';
import { useStaffOrders } from '../useStaffOrders';
import { listMenuItems } from '../../services/menu';
import { useRealtimeTable } from '../../hooks/useRealtime';
import type { MenuItemRow } from '../../types/database';

// Operational alerts the kitchen needs to act on: new orders awaiting action,
// and menu items currently disabled.
export function StaffAlerts({ onOpenOrder }: { onOpenOrder: (id: string) => void }) {
  const { orders } = useStaffOrders();
  const pending = orders.filter((o) => o.status === 'placed');

  const [items, setItems] = useState<MenuItemRow[]>([]);
  const load = useCallback(async () => {
    setItems(await listMenuItems());
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useRealtimeTable<Record<string, unknown>>({
    table: 'menu_items',
    event: '*',
    onChange: () => {
      void load();
    },
  });
  const disabled = items.filter((i) => !i.available);

  const empty = pending.length === 0 && disabled.length === 0;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Alerts</Text>
        <Pill label={`${pending.length + disabled.length}`} tone="primary" />
      </View>

      {empty ? (
        <Empty
          icon={<BellIcon size={32} color={colors.primary} />}
          title="All clear"
          subtitle="New orders and inventory issues will show up here."
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
          {pending.length > 0 && (
            <View style={{ gap: spacing.sm }}>
              <Text style={styles.sectionTitle}>New orders need action</Text>
              {pending.map((o) => (
                <Pressable
                  key={o.id}
                  onPress={() => onOpenOrder(o.id)}
                  style={({ pressed }) => [styles.row, pressed && { opacity: 0.9 }]}
                >
                  <View style={styles.iconWrap}>
                    <ReceiptIcon size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>New order #{o.short_code}</Text>
                    <Text style={styles.rowSub}>{o.customer_name}</Text>
                  </View>
                  <Text style={styles.amount}>{ZMW(Number(o.total))}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {disabled.length > 0 && (
            <View style={{ gap: spacing.sm }}>
              <Text style={styles.sectionTitle}>Disabled menu items</Text>
              {disabled.map((i) => (
                <View key={i.id} style={styles.row}>
                  <View style={styles.iconWrap}>
                    <SidesIcon size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{i.name}</Text>
                    <Text style={styles.rowSub}>Hidden from customers</Text>
                  </View>
                  <Pill label="Off" tone="danger" />
                </View>
              ))}
            </View>
          )}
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
  sectionTitle: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.text },
  rowSub: { fontSize: font.size.sm, color: colors.textMuted, marginTop: 2 },
  amount: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.primary },
});
