import React, { useMemo, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Empty } from '../../components/Empty';
import { BellIcon, ReceiptIcon, TagIcon, SparkleIcon, InfoIcon } from '../../components/Icon';
import { useOrders } from '../../store/orders';
import { useSession } from '../../store/session';
import { useNotificationCenter } from '../../store/notificationCenter';
import { buildNotificationFeed, type FeedItem, type FeedKind } from '../../utils/notificationFeed';

export function NotificationCenterScreen({ onBack }: { onBack: () => void }) {
  const phone = useSession((s) => s.customerPhone);
  const allOrders = useOrders((s) => s.orders);
  const earned = useOrders((s) => s.loyaltyFor(phone));
  const readIds = useNotificationCenter((s) => s.readIds);
  const markRead = useNotificationCenter((s) => s.markRead);

  const orders = useMemo(
    () => allOrders.filter((o) => !phone || o.customerPhone === phone),
    [allOrders, phone]
  );
  const feed = useMemo(
    () => buildNotificationFeed({ orders, points: earned }),
    [orders, earned]
  );

  // Snapshot which items were unread before this screen marks them read.
  const wasUnread = useRef(new Set(feed.filter((f) => !readIds.includes(f.id)).map((f) => f.id)));
  useEffect(() => {
    markRead(feed.map((f) => f.id));
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Notifications" onBack={onBack} />
      {feed.length === 0 ? (
        <Empty
          icon={<BellIcon size={32} color={colors.primary} />}
          title="Nothing here yet"
          subtitle="Order updates, offers, and rewards will show up here."
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}>
          {feed.map((item) => (
            <Row key={item.id} item={item} unread={wasUnread.current.has(item.id)} />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function Row({ item, unread }: { item: FeedItem; unread: boolean }) {
  return (
    <View style={[styles.row, unread && styles.rowUnread]}>
      <View style={styles.iconWrap}>{iconFor(item.kind)}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.body} numberOfLines={2}>
          {item.body}
        </Text>
        <Text style={styles.time}>{timeAgo(item.at)}</Text>
      </View>
      {unread && <View style={styles.dot} />}
    </View>
  );
}

function iconFor(kind: FeedKind): React.ReactNode {
  switch (kind) {
    case 'order':
      return <ReceiptIcon size={20} color={colors.primary} />;
    case 'promo':
      return <TagIcon size={20} color={colors.primary} />;
    case 'loyalty':
      return <SparkleIcon size={20} color={colors.primary} />;
    case 'announcement':
      return <InfoIcon size={20} color={colors.primary} />;
  }
}

function timeAgo(at: number): string {
  const mins = Math.floor((Date.now() - at) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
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
  rowUnread: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.text },
  body: { fontSize: font.size.sm, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
  time: { fontSize: font.size.xs, color: colors.textSubtle, marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
});
