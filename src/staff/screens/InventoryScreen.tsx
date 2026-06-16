import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Switch,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Pill } from '../../components/Pill';
import { Empty } from '../../components/Empty';
import { SidesIcon } from '../../components/Icon';
import { listMenuItems } from '../../services/menu';
import { useRealtimeTable } from '../../hooks/useRealtime';
import { useNetwork, isOnlineNow } from '../../offline/network';
import { setCachedMenu, getCachedMenu } from '../../offline/staffCache';
import { toggleItemAvailability } from '../../offline/staffActions';
import type { MenuItemRow } from '../../types/database';

export function InventoryScreen() {
  const [items, setItems] = useState<MenuItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const isOnline = useNetwork((s) => s.isOnline);

  const load = useCallback(async () => {
    if (isOnlineNow()) {
      const fresh = await listMenuItems();
      setItems(fresh);
      await setCachedMenu(fresh);
    } else {
      const cached = await getCachedMenu();
      if (cached) setItems(cached);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void load();
  }, [isOnline, load]);

  useRealtimeTable<Record<string, unknown>>({
    table: 'menu_items',
    event: '*',
    onChange: () => {
      void load();
    },
  });

  const toggle = async (item: MenuItemRow) => {
    // Optimistic flip; the action caches, sends or queues, and realtime reconciles.
    setItems((prev) => prev.map((m) => (m.id === item.id ? { ...m, available: !m.available } : m)));
    await toggleItemAvailability(item.id, !item.available);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Inventory</Text>
        <Pill label={`${items.filter((i) => !i.available).length} off`} tone="warning" />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : items.length === 0 ? (
        <Empty
          icon={<SidesIcon size={32} color={colors.primary} />}
          title="No menu items"
          subtitle="Add items from the manager tools or seed the menu."
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}>
          {items.map((item) => (
            <View key={item.id} style={styles.row}>
              {item.image_url ? (
                <Image source={{ uri: item.image_url }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.thumbPlaceholder]}>
                  <SidesIcon size={20} color={colors.primary} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.price}>{ZMW(Number(item.price))}</Text>
                <Pill
                  label={item.available ? 'Available' : 'Disabled'}
                  tone={item.available ? 'success' : 'danger'}
                />
              </View>
              <Switch
                value={item.available}
                onValueChange={() => toggle(item)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.white}
              />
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
  thumb: { width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.text },
  price: { fontSize: font.size.sm, color: colors.textMuted, marginVertical: 2 },
});
