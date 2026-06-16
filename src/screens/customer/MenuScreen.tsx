import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { colors, font, radius, spacing, shadow, ZMW } from '../../theme/theme';
import { CATEGORIES, MENU, type Category, type MenuItem } from '../../data/menu';
import { MenuCard } from '../../components/MenuCard';
import { BrandMark } from '../../components/BrandMark';
import { useCart } from '../../store/cart';
import { useSession, useStock } from '../../store/session';
import { useOrders } from '../../store/orders';
import { useFavorites } from '../../store/favorites';
import { useNotificationCenter } from '../../store/notificationCenter';
import { dailySpecial } from '../../data/promotions';
import { buildNotificationFeed } from '../../utils/notificationFeed';
import {
  CartIcon,
  CategoryIcon,
  ReceiptIcon,
  SearchIcon,
  ShawarmaIcon,
  SparkleIcon,
  UserIcon,
  BellIcon,
  TagIcon,
  RepeatIcon,
  PlusIcon,
} from '../../components/Icon';

type Props = {
  onOpenCart: () => void;
  onOpenItem: (id: string) => void;
  onOpenOrders: () => void;
  onOpenSettings: () => void;
  onOpenFavorites: () => void;
  onOpenRewards: () => void;
  onOpenNotifications: () => void;
  onOpenPromotions: () => void;
};

export function MenuScreen({
  onOpenCart,
  onOpenItem,
  onOpenOrders,
  onOpenSettings,
  onOpenFavorites,
  onOpenRewards,
  onOpenNotifications,
  onOpenPromotions,
}: Props) {
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [q, setQ] = useState('');

  const cartItems = useCart((s) => s.items);
  const cartCount = cartItems.reduce((n, i) => n + i.qty, 0);
  const cartSubtotal = cartItems.reduce((n, i) => n + i.price * i.qty, 0);
  const add = useCart((s) => s.add);
  const addMany = useCart((s) => s.addMany);

  const customerPhone = useSession((s) => s.customerPhone);
  const customerName = useSession((s) => s.customerName);
  const outOfStock = useStock((s) => s.outOfStock);
  const isOut = (id: string) => !!outOfStock[id];

  const allOrders = useOrders((s) => s.orders);
  const loyalty = useOrders((s) => s.loyaltyFor(customerPhone));
  const favIds = useFavorites((s) => s.ids);
  const toggleFav = useFavorites((s) => s.toggle);
  const readIds = useNotificationCenter((s) => s.readIds);

  const myOrders = useMemo(
    () => allOrders.filter((o) => !customerPhone || o.customerPhone === customerPhone),
    [allOrders, customerPhone]
  );
  const lastOrder = myOrders[0];
  const feed = useMemo(
    () => buildNotificationFeed({ orders: myOrders, points: loyalty }),
    [myOrders, loyalty]
  );
  const unread = feed.filter((f) => !readIds.includes(f.id)).length;

  const special = dailySpecial();
  const popular = useMemo(
    () => MENU.filter((m) => m.tags?.some((t) => t === 'bestseller' || t === 'combo')),
    []
  );
  const favItems = useMemo(() => MENU.filter((m) => favIds.includes(m.id)), [favIds]);

  const filtered = useMemo(() => {
    let list = MENU;
    if (cat !== 'all') list = list.filter((m) => m.category === cat);
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (m) => m.name.toLowerCase().includes(needle) || m.description.toLowerCase().includes(needle)
      );
    }
    return list;
  }, [cat, q]);

  const showHome = q.trim() === '' && cat === 'all';

  const reorderLast = () => {
    if (!lastOrder) return;
    addMany(lastOrder.items.map((i) => ({ itemId: i.itemId, qty: i.qty })));
    onOpenCart();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.brandLockup}>
            <BrandMark size={48} />
            <View>
              <Text style={styles.hello}>
                {customerName ? `Hi, ${customerName.split(' ')[0]}` : 'Welcome'}
              </Text>
              <Text style={styles.brand}>9TO9 Shawarma</Text>
            </View>
          </View>
          <View style={styles.topBarActions}>
            <Pressable
              onPress={onOpenNotifications}
              style={styles.iconBtn}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
            >
              <BellIcon size={20} color={colors.text} />
              {unread > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
                </View>
              )}
            </Pressable>
            <Pressable
              onPress={onOpenSettings}
              style={styles.iconBtn}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Profile and settings"
            >
              <UserIcon size={20} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        {/* Loyalty hero */}
        <Pressable onPress={onOpenRewards} style={styles.hero}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>OPEN NOW · 9AM to 9PM</Text>
            <Text style={styles.heroTitle}>Wraps that wrap{'\n'}your day right.</Text>
            <View style={styles.heroChips}>
              <View style={styles.heroChip}>
                <SparkleIcon size={14} color={colors.primary} />
                <Text style={styles.heroChipText}>{loyalty} points</Text>
              </View>
              <View style={styles.heroChip}>
                <Text style={styles.heroChipText}>View rewards</Text>
              </View>
            </View>
          </View>
          <View style={styles.heroIcon}>
            <ShawarmaIcon size={64} color={colors.white} />
          </View>
        </Pressable>

        {/* Search */}
        <View style={styles.searchWrap}>
          <SearchIcon size={20} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search shawarma, platters, sides"
            placeholderTextColor={colors.textSubtle}
            style={styles.searchInput}
          />
        </View>

        {/* Daily special banner */}
        {showHome && special && (
          <Pressable onPress={onOpenPromotions} style={styles.promoBanner}>
            <View style={styles.promoIcon}>
              <TagIcon size={22} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.promoTitle}>{special.title}</Text>
              <Text style={styles.promoDesc} numberOfLines={1}>
                {special.description}
              </Text>
            </View>
            <Text style={styles.promoCta}>See all</Text>
          </Pressable>
        )}

        {/* Order again */}
        {showHome && lastOrder && (
          <Section title="Order again" actionLabel="My orders" onAction={onOpenOrders}>
            <Pressable onPress={reorderLast} style={styles.reorderCard}>
              <View style={styles.reorderIcon}>
                <RepeatIcon size={22} color={colors.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.reorderItems} numberOfLines={1}>
                  {lastOrder.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                </Text>
                <Text style={styles.reorderSub}>Tap to add these to your cart</Text>
              </View>
              <Text style={styles.reorderTotal}>{ZMW(lastOrder.total)}</Text>
            </Pressable>
          </Section>
        )}

        {/* Favorites rail */}
        {showHome && favItems.length > 0 && (
          <Section title="Your favorites" actionLabel="See all" onAction={onOpenFavorites}>
            <Rail items={favItems} onOpenItem={onOpenItem} onAdd={(id) => add(id, 1)} />
          </Section>
        )}

        {/* Popular rail */}
        {showHome && (
          <Section title="Popular right now">
            <Rail items={popular} onOpenItem={onOpenItem} onAdd={(id) => add(id, 1)} />
          </Section>
        )}

        {/* Category strip */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catStrip}>
          <CategoryChip
            label="All"
            active={cat === 'all'}
            onPress={() => setCat('all')}
            icon={<SparkleIcon size={18} color={cat === 'all' ? colors.white : colors.primary} />}
          />
          {CATEGORIES.map((c) => (
            <CategoryChip
              key={c.id}
              label={c.label}
              active={cat === c.id}
              onPress={() => setCat(c.id)}
              icon={
                <CategoryIcon name={c.icon} size={18} color={cat === c.id ? colors.white : colors.primary} />
              }
            />
          ))}
        </ScrollView>

        {/* Menu */}
        <View style={styles.menuList}>
          {filtered.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              outOfStock={isOut(item.id)}
              isFavorite={favIds.includes(item.id)}
              onToggleFavorite={() => toggleFav(item.id)}
              onPress={() => onOpenItem(item.id)}
              onAdd={() => add(item.id, 1)}
            />
          ))}
          {filtered.length === 0 && (
            <Text style={styles.noResults}>No items match "{q}". Try a different search.</Text>
          )}
        </View>
      </ScrollView>

      {/* Floating bar */}
      <View style={styles.floatBar}>
        <Pressable onPress={onOpenOrders} style={styles.floatGhost} hitSlop={6}>
          <ReceiptIcon size={20} color={colors.white} />
          <Text style={styles.floatGhostText}>My orders</Text>
        </Pressable>
        <Pressable onPress={onOpenCart} style={styles.floatPrimary}>
          <CartIcon size={22} color={colors.white} />
          <Text style={styles.floatText}>View cart {cartCount > 0 ? `· ${cartCount}` : ''}</Text>
          {cartCount > 0 && <Text style={styles.floatPrice}>{ZMW(cartSubtotal)}</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Section({
  title,
  actionLabel,
  onAction,
  children,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {actionLabel && onAction && (
          <Pressable onPress={onAction} hitSlop={6}>
            <Text style={styles.sectionAction}>{actionLabel}</Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

function Rail({
  items,
  onOpenItem,
  onAdd,
}: {
  items: MenuItem[];
  onOpenItem: (id: string) => void;
  onAdd: (id: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
      {items.map((item) => (
        <Pressable key={item.id} onPress={() => onOpenItem(item.id)} style={styles.railCard}>
          <Image source={{ uri: item.image }} style={styles.railImg} resizeMode="cover" />
          <Text style={styles.railName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.railBottom}>
            <Text style={styles.railPrice}>{ZMW(item.price)}</Text>
            <Pressable onPress={() => onAdd(item.id)} style={styles.railAdd} hitSlop={6}>
              <PlusIcon size={16} />
            </Pressable>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function CategoryChip({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  icon: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
    >
      {icon}
      <Text style={[styles.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  hello: { fontSize: font.size.sm, color: colors.textMuted, fontWeight: font.weight.semibold },
  brand: { fontSize: font.size.xxl, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.5 },
  topBarActions: { flexDirection: 'row', gap: spacing.sm },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.danger,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: font.weight.black },
  hero: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...shadow.raised,
  },
  heroEyebrow: { color: colors.primaryLight, fontSize: font.size.xs, fontWeight: font.weight.bold, letterSpacing: 1.5 },
  heroTitle: {
    color: colors.white,
    fontSize: font.size.xxl,
    fontWeight: font.weight.black,
    letterSpacing: -0.5,
    marginTop: 4,
    lineHeight: 30,
  },
  heroChips: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap' },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  heroChipText: { color: colors.white, fontSize: font.size.xs, fontWeight: font.weight.bold },
  heroIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 50,
  },
  searchInput: { flex: 1, fontSize: font.size.md, color: colors.text },
  promoBanner: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    backgroundColor: colors.text,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  promoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTitle: { color: colors.white, fontSize: font.size.md, fontWeight: font.weight.bold },
  promoDesc: { color: 'rgba(255,255,255,0.75)', fontSize: font.size.xs, marginTop: 2 },
  promoCta: { color: colors.accent, fontSize: font.size.sm, fontWeight: font.weight.bold },
  section: { marginTop: spacing.xl },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: { fontSize: font.size.xl, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.3 },
  sectionAction: { fontSize: font.size.sm, fontWeight: font.weight.bold, color: colors.primary },
  reorderCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  reorderIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderItems: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.text },
  reorderSub: { fontSize: font.size.xs, color: colors.textMuted, marginTop: 2 },
  reorderTotal: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.primary },
  rail: { paddingHorizontal: spacing.lg, gap: spacing.md },
  railCard: {
    width: 150,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginRight: spacing.md,
  },
  railImg: { width: '100%', height: 100, backgroundColor: colors.primarySoft },
  railName: {
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    color: colors.text,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  railBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
  },
  railPrice: { fontSize: font.size.md, fontWeight: font.weight.black, color: colors.primary },
  railAdd: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catStrip: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
  },
  chipText: { fontSize: font.size.sm, fontWeight: font.weight.bold, color: colors.text },
  menuList: { paddingHorizontal: spacing.lg, gap: spacing.md },
  noResults: { textAlign: 'center', color: colors.textMuted, paddingVertical: spacing.xxl },
  floatBar: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.text,
    borderRadius: radius.pill,
    padding: 6,
    ...shadow.raised,
  },
  floatPrimary: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: spacing.sm,
  },
  floatGhost: { paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 6 },
  floatGhostText: { color: colors.white, fontWeight: font.weight.bold, fontSize: font.size.sm },
  floatText: { color: colors.white, fontWeight: font.weight.bold, fontSize: font.size.md },
  floatPrice: { color: colors.white, fontWeight: font.weight.black, fontSize: font.size.md },
});
