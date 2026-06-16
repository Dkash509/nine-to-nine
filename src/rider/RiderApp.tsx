import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, radius, spacing } from '../theme/theme';
import { isSupabaseConfigured, isDemo } from '../config/env';
import { useAuth } from '../store/auth';
import { Button } from '../components/Button';
import { BikeIcon, ReceiptIcon, GearIcon } from '../components/Icon';
import { startNetworkMonitor } from '../offline/network';
import { useSyncEngine } from '../offline/syncEngine';
import { OfflineBanner, useBannerVisible, BANNER_BODY_HEIGHT } from '../offline/OfflineBanner';
import { RiderLogin } from './screens/RiderLogin';
import { RiderDeliveries } from './screens/RiderDeliveries';
import { RiderDeliveryDetail } from './screens/RiderDeliveryDetail';
import { RiderHistory } from './screens/RiderHistory';
import { RiderSettings } from './screens/RiderSettings';

type Tab = 'deliveries' | 'history' | 'settings';

const allowed = (role: string): boolean => role === 'rider' || role === 'admin';

export function RiderApp() {
  const init = useAuth((s) => s.init);
  const status = useAuth((s) => s.status);
  const profile = useAuth((s) => s.profile);
  const signOut = useAuth((s) => s.signOut);
  const signInDemo = useAuth((s) => s.signInDemo);

  useEffect(() => startNetworkMonitor(), []);
  useSyncEngine();
  const bannerVisible = useBannerVisible();

  useEffect(() => {
    if (isDemo) {
      if (!profile) signInDemo('rider');
    } else {
      init();
    }
  }, [isDemo ? profile : null, init, signInDemo]);

  let content: React.ReactNode;
  if (isDemo) {
    content = profile ? <RiderShell /> : <Splash />;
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
    content = <RiderLogin />;
  } else if (profile && !allowed(profile.role)) {
    content = <AccessDenied email={profile.email} onSignOut={() => void signOut()} />;
  } else {
    content = <RiderShell />;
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

function RiderShell() {
  const [tab, setTab] = useState<Tab>('deliveries');
  const [detailId, setDetailId] = useState<string | null>(null);

  if (detailId) {
    return <RiderDeliveryDetail deliveryId={detailId} onBack={() => setDetailId(null)} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {tab === 'deliveries' && <RiderDeliveries onOpen={setDetailId} />}
        {tab === 'history' && <RiderHistory />}
        {tab === 'settings' && <RiderSettings />}
      </View>
      <TabBar tab={tab} onChange={setTab} />
    </View>
  );
}

function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const insets = useSafeAreaInsets();
  const tabs: { key: Tab; label: string; icon: (a: boolean) => React.ReactNode }[] = [
    { key: 'deliveries', label: 'Deliveries', icon: (a) => <BikeIcon size={22} color={a ? colors.primary : colors.textSubtle} /> },
    { key: 'history', label: 'History', icon: (a) => <ReceiptIcon size={22} color={a ? colors.primary : colors.textSubtle} /> },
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
      <BikeIcon size={48} color={colors.primary} />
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
        <Text style={styles.noticeTitle}>Rider access only</Text>
        <Text style={styles.noticeBody}>
          {email ? `${email} is not a rider account.` : 'This account is not a rider account.'} Ask your
          manager to grant rider access.
        </Text>
        <Button label="Sign out" variant="secondary" full onPress={onSignOut} style={{ marginTop: spacing.lg }} />
      </View>
    </SafeAreaView>
  );
}

function DemoStrip() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.demoStrip, { paddingTop: insets.top }]}>
      <View style={styles.demoBody}>
        <Text style={styles.demoText}>DEMO MODE | sample deliveries, not connected to a backend</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  demoStrip: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 15, backgroundColor: colors.text },
  demoBody: { height: BANNER_BODY_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  demoText: { color: colors.accent, fontSize: 11, fontWeight: font.weight.bold, letterSpacing: 0.5 },
});
