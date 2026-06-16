import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { colors, font, radius, spacing, shadow, ZMW } from '../../theme/theme';
import { Empty } from '../../components/Empty';
import { MoneyIcon, ReceiptIcon, BikeIcon, ClockIcon, StarIcon } from '../../components/Icon';
import { useAuth } from '../../store/auth';
import { useStaffOrders } from '../useStaffOrders';
import { isManagerRole } from '../roles';
import { isToday } from '../orderStatus';
import { getMostSold, type SoldItem } from '../../services/analytics';

export function StaffDashboard() {
  const role = useAuth((s) => s.profile?.role ?? 'staff');
  const fullName = useAuth((s) => s.profile?.full_name ?? '');
  const { orders, reload } = useStaffOrders();
  const [mostSold, setMostSold] = useState<SoldItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadSold = useCallback(async () => {
    setMostSold(await getMostSold(5));
  }, []);

  useEffect(() => {
    void loadSold();
  }, [loadSold]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([reload(), loadSold()]);
    setRefreshing(false);
  };

  const today = orders.filter((o) => isToday(o.created_at));
  const revenue = today
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total), 0);
  const active = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;
  const pending = orders.filter((o) => o.status === 'placed').length;
  const manager = isManagerRole(role);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 32, gap: spacing.lg }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <View>
          <Text style={styles.eyebrow}>9TO9 KITCHEN</Text>
          <Text style={styles.brand}>{fullName ? `Hi, ${fullName.split(' ')[0]}` : 'Dashboard'}</Text>
        </View>

        <View style={styles.statGrid}>
          {manager && (
            <StatCard
              label="Today's revenue"
              value={ZMW(revenue)}
              tone="primary"
              icon={<MoneyIcon size={20} color={colors.white} />}
            />
          )}
          <StatCard
            label="Today's orders"
            value={today.length.toString()}
            tone="dark"
            icon={<ReceiptIcon size={20} color={colors.white} />}
          />
          <StatCard
            label="Active orders"
            value={active.toString()}
            tone="dark"
            icon={<BikeIcon size={20} color={colors.white} />}
          />
          <StatCard
            label="Pending"
            value={pending.toString()}
            tone={pending > 0 ? 'warning' : 'dark'}
            icon={<ClockIcon size={20} color={colors.white} />}
          />
        </View>

        <View>
          <Text style={styles.sectionTitle}>Most sold items</Text>
          {mostSold.length === 0 ? (
            <Empty
              icon={<StarIcon size={28} color={colors.primary} />}
              title="No sales data yet"
              subtitle="Top sellers appear here as orders come in."
            />
          ) : (
            <View style={{ gap: spacing.sm }}>
              {mostSold.map((item, i) => (
                <View key={item.item_name} style={styles.soldRow}>
                  <Text style={styles.soldRank}>{i + 1}</Text>
                  <Text style={styles.soldName} numberOfLines={1}>
                    {item.item_name}
                  </Text>
                  <Text style={styles.soldQty}>{item.quantity} sold</Text>
                  {manager && <Text style={styles.soldRevenue}>{ZMW(item.revenue)}</Text>}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone: 'primary' | 'dark' | 'warning';
  icon: React.ReactNode;
}) {
  const bg = tone === 'primary' ? colors.primary : tone === 'warning' ? colors.warning : colors.text;
  return (
    <View style={[styles.statCard, { backgroundColor: bg }]}>
      <View style={styles.statIcon}>{icon}</View>
      <Text style={styles.statLabel}>{label.toUpperCase()}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  eyebrow: { fontSize: font.size.xs, color: colors.primary, fontWeight: font.weight.bold, letterSpacing: 1.5 },
  brand: { fontSize: font.size.xxl, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.5 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statCard: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: 150,
    padding: spacing.lg,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statLabel: { fontSize: font.size.xs, color: 'rgba(255,255,255,0.85)', fontWeight: font.weight.bold, letterSpacing: 1 },
  statValue: { fontSize: font.size.xxl, color: colors.white, fontWeight: font.weight.black, marginTop: 2, letterSpacing: -0.4 },
  sectionTitle: {
    fontSize: font.size.lg,
    fontWeight: font.weight.black,
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: spacing.md,
  },
  soldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  soldRank: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    color: colors.primary,
    fontWeight: font.weight.black,
    fontSize: font.size.sm,
    textAlign: 'center',
    lineHeight: 26,
    overflow: 'hidden',
  },
  soldName: { flex: 1, fontSize: font.size.md, fontWeight: font.weight.semibold, color: colors.text },
  soldQty: { fontSize: font.size.sm, color: colors.textMuted, fontWeight: font.weight.semibold },
  soldRevenue: { fontSize: font.size.sm, color: colors.primary, fontWeight: font.weight.black, minWidth: 56, textAlign: 'right' },
});
