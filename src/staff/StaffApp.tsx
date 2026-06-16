import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, radius, spacing } from '../theme/theme';
import { isSupabaseConfigured, isDemo } from '../config/env';
import { useAuth } from '../store/auth';
import { isStaffRole } from './roles';
import { Button } from '../components/Button';
import { OfflineBanner, useBannerVisible, BANNER_BODY_HEIGHT } from '../offline/OfflineBanner';
import {
  MoneyIcon,
  ReceiptIcon,
  SidesIcon,
  BellIcon,
  GearIcon,
  ChefIcon,
} from '../components/Icon';
import { startNetworkMonitor } from '../offline/network';
import { useSyncEngine } from '../offline/syncEngine';
import { StaffLogin } from './screens/StaffLogin';
import { StaffDashboard } from './screens/StaffDashboard';
import { OrdersBoard } from './screens/OrdersBoard';
import { StaffOrderDetail } from './screens/StaffOrderDetail';
import { InventoryScreen } from './screens/InventoryScreen';
import { StaffAlerts } from './screens/StaffAlerts';
import { StaffSettings } from './screens/StaffSettings';

type Tab = 'dashboard' | 'orders' | 'inventory' | 'alerts' | 'settings';

export function StaffApp() {
  const init = useAuth((s) => s.init);
  const status = useAuth((s) => s.status);
  const profile = useAuth((s) => s.profile);
  const signOut = useAuth((s) => s.signOut);
  const signInDemo = useAuth((s) => s.signInDemo);

  // Connectivity monitor + outbox flush run for the whole staff session.
  useEffect(() => startNetworkMonitor(), []);
  useSyncEngine();
  const bannerVisible = useBannerVisible();

  // Demo mode skips Supabase and seeds a manager profile so every screen shows.
  useEffect(() => {
    if (isDemo) {
      if (!profile) signInDemo();
    } else {
      init();
    }
  }, [isDemo ? profile : null, init, signInDemo]);

  let content: React.ReactNode;
  if (isDemo) {
    content = profile ? <StaffShell /> : <Splash />;
  } else if (!isSupabaseConfigured) {
    content = (
      <Notice
        title="Backend not configured"
        body="Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env, then restart the app."
      />
    );
  } else if (status === 'unknown' || (status === 'signedIn' && !profile)) {
    content = <Splash />;
  } else if (status === 'signedOut') {
    content = <StaffLogin />;
  } else if (profile && !isStaffRole(profile.role)) {
    content = <AccessDenied email={profile.email} onSignOut={() => void signOut()} />;
  } else {
    content = <StaffShell />;
  }

  const demoStripVisible = isDemo && !bannerVisible;
  const reserveTop = bannerVisible || demoStripVisible;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, paddingTop: reserveTop ? BANNER_BODY_HEIGHT : 0 }}>{content}</View>
      <OfflineBanner />
      {demoStripVisible && <DemoStrip />}
    </View>
  );
}

function DemoStrip() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.demoStrip, { paddingTop: insets.top }]}>
      <View style={styles.demoBody}>
        <Text style={styles.demoText}>DEMO MODE · sample data, not connected to a backend</Text>
      </View>
    </View>
  );
}

function StaffShell() {
  const [tab, setTab] = useState<Tab>('orders');
  const [detailId, setDetailId] = useState<string | null>(null);

  if (detailId) {
    return <StaffOrderDetail orderId={detailId} onBack={() => setDetailId(null)} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {tab === 'dashboard' && <StaffDashboard />}
        {tab === 'orders' && <OrdersBoard onOpenOrder={setDetailId} />}
        {tab === 'inventory' && <InventoryScreen />}
        {tab === 'alerts' && <StaffAlerts onOpenOrder={setDetailId} />}
        {tab === 'settings' && <StaffSettings />}
      </View>
      <TabBar tab={tab} onChange={setTab} />
    </View>
  );
}

function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const insets = useSafeAreaInsets();
  const tabs: { key: Tab; label: string; icon: (active: boolean) => React.ReactNode }[] = [
    { key: 'dashboard', label: 'Stats', icon: (a) => <MoneyIcon size={22} color={a ? colors.primary : colors.textSubtle} /> },
    { key: 'orders', label: 'Orders', icon: (a) => <ReceiptIcon size={22} color={a ? colors.primary : colors.textSubtle} /> },
    { key: 'inventory', label: 'Inventory', icon: (a) => <SidesIcon size={22} color={a ? colors.primary : colors.textSubtle} /> },
    { key: 'alerts', label: 'Alerts', icon: (a) => <BellIcon size={22} color={a ? colors.primary : colors.textSubtle} /> },
    { key: 'settings', label: 'Settings', icon: (a) => <GearIcon size={22} color={a ? colors.primary : colors.textSubtle} /> },
  ];
  return (
    <View
      style={[
        styles.tabBar,
        { paddingTop: spacing.md, paddingBottom: Math.max(insets.bottom, spacing.sm) + spacing.sm },
      ]}
    >
      {tabs.map((t) => {
        const active = t.key === tab;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange(t.key)}
            style={styles.tab}
            accessibilityRole="button"
            accessibilityLabel={t.label}
          >
            {t.icon(active)}
            <Text style={[styles.tabLabel, active && { color: colors.primary }]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Splash() {
  return (
    <View style={styles.center}>
      <ChefIcon size={48} color={colors.primary} />
      <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />
    </View>
  );
}

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <SafeAreaView style={styles.center}>
      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>{title}</Text>
        <Text style={styles.noticeBody}>{body}</Text>
      </View>
    </SafeAreaView>
  );
}

function AccessDenied({ email, onSignOut }: { email: string | null; onSignOut: () => void }) {
  return (
    <SafeAreaView style={styles.center}>
      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>Staff access only</Text>
        <Text style={styles.noticeBody}>
          {email ? `${email} is not a staff account.` : 'This account is not a staff account.'}{' '}
          Ask your manager to grant kitchen, manager, or admin access.
        </Text>
        <Button label="Sign out" variant="secondary" full onPress={onSignOut} style={{ marginTop: spacing.lg }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  demoStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 15,
    backgroundColor: colors.text,
  },
  demoBody: {
    height: BANNER_BODY_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoText: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: font.weight.bold,
    letterSpacing: 0.5,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  tabLabel: { fontSize: 11, fontWeight: font.weight.bold, color: colors.textSubtle },
  noticeCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.sm,
    maxWidth: 380,
  },
  noticeTitle: { fontSize: font.size.xl, fontWeight: font.weight.black, color: colors.text },
  noticeBody: { fontSize: font.size.md, color: colors.textMuted, lineHeight: 22 },
});
