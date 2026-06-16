import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Switch,
  Linking,
  Alert,
} from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { Header } from '../../components/Header';
import { ListRow } from '../../components/ListRow';
import {
  UserIcon,
  PinIcon,
  BellIcon,
  InfoIcon,
  DocumentIcon,
  MailIcon,
  ShieldIcon,
  LogOutIcon,
  SparkleIcon,
} from '../../components/Icon';
import { useSession } from '../../store/session';
import { usePreferences, type NotificationPrefs } from '../../store/preferences';
import { useAuth } from '../../store/auth';
import { isSupabaseConfigured, APP_VERSION } from '../../config/env';
import { SHOP } from '../../data/shop';

export type InfoKind = 'about' | 'privacy' | 'terms';

export function SettingsScreen({
  onBack,
  onOpenProfile,
  onOpenAddresses,
  onOpenAuth,
  onOpenInfo,
}: {
  onBack: () => void;
  onOpenProfile: () => void;
  onOpenAddresses: () => void;
  onOpenAuth: () => void;
  onOpenInfo: (kind: InfoKind) => void;
}) {
  const customerName = useSession((s) => s.customerName);
  const customerPhone = useSession((s) => s.customerPhone);
  const addresses = usePreferences((s) => s.addresses);
  const notifications = usePreferences((s) => s.notifications);
  const setNotificationPref = usePreferences((s) => s.setNotificationPref);

  const status = useAuth((s) => s.status);
  const profile = useAuth((s) => s.profile);
  const signOut = useAuth((s) => s.signOut);

  const displayName = profile?.full_name || customerName || 'Guest';
  const displayPhone = profile?.phone || customerPhone || 'No phone added';

  const contact = () => {
    Alert.alert('Contact 9TO9', SHOP.phoneDisplay, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Call', onPress: () => Linking.openURL(`tel:${SHOP.phone}`) },
      {
        text: 'WhatsApp',
        onPress: () =>
          Linking.openURL(`https://wa.me/${SHOP.phone.replace('+', '')}`),
      },
    ]);
  };

  const confirmSignOut = () => {
    Alert.alert('Log out', 'Sign out of your 9TO9 account?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Profile and settings" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 48, gap: spacing.lg }}>
        {/* Profile summary */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <UserIcon size={30} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profilePhone}>{displayPhone}</Text>
          </View>
        </View>

        <Group title="Account">
          <ListRow
            icon={<UserIcon size={20} color={colors.primary} />}
            title="My profile"
            subtitle="Name and phone number"
            onPress={onOpenProfile}
          />
          <ListRow
            icon={<PinIcon size={20} color={colors.primary} />}
            title="Saved addresses"
            subtitle={addresses.length > 0 ? `${addresses.length} saved` : 'None yet'}
            onPress={onOpenAddresses}
          />
          {isSupabaseConfigured &&
            (status === 'signedIn' ? (
              <ListRow
                icon={<SparkleIcon size={20} color={colors.primary} />}
                title="Account"
                subtitle={profile?.email ?? 'Signed in'}
                right={<Text style={styles.signedIn}>Synced</Text>}
              />
            ) : (
              <ListRow
                icon={<SparkleIcon size={20} color={colors.primary} />}
                title="Sign in or create account"
                subtitle="Sync orders and loyalty across devices"
                onPress={onOpenAuth}
              />
            ))}
        </Group>

        <Group title="Notifications">
          <ToggleRow
            label="Order updates"
            value={notifications.orderUpdates}
            onChange={(v) => setNotificationPref('orderUpdates', v)}
          />
          <ToggleRow
            label="Promotions and offers"
            value={notifications.promotions}
            onChange={(v) => setNotificationPref('promotions', v)}
          />
          <ToggleRow
            label="Loyalty rewards"
            value={notifications.loyalty}
            onChange={(v) => setNotificationPref('loyalty', v)}
          />
        </Group>

        <Group title="Support">
          <ListRow
            icon={<MailIcon size={20} color={colors.primary} />}
            title="Contact support"
            subtitle={SHOP.phoneDisplay}
            onPress={contact}
          />
        </Group>

        <Group title="About">
          <ListRow
            icon={<InfoIcon size={20} color={colors.primary} />}
            title="About 9TO9"
            onPress={() => onOpenInfo('about')}
          />
          <ListRow
            icon={<ShieldIcon size={20} color={colors.primary} />}
            title="Privacy policy"
            onPress={() => onOpenInfo('privacy')}
          />
          <ListRow
            icon={<DocumentIcon size={20} color={colors.primary} />}
            title="Terms and conditions"
            onPress={() => onOpenInfo('terms')}
          />
          <ListRow
            icon={<InfoIcon size={20} color={colors.textMuted} />}
            title="App version"
            right={<Text style={styles.version}>{APP_VERSION}</Text>}
          />
        </Group>

        {status === 'signedIn' && (
          <ListRow
            icon={<LogOutIcon size={20} color={colors.danger} />}
            title="Log out"
            danger
            onPress={confirmSignOut}
            right={null}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={{ gap: spacing.sm }}>{children}</View>
    </View>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <ListRow
      icon={<BellIcon size={20} color={colors.primary} />}
      title={label}
      right={
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.white}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: font.size.xl,
    fontWeight: font.weight.black,
    color: colors.white,
    letterSpacing: -0.3,
  },
  profilePhone: { fontSize: font.size.sm, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  groupTitle: {
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginLeft: spacing.xs,
  },
  signedIn: { fontSize: font.size.sm, fontWeight: font.weight.bold, color: colors.success },
  version: { fontSize: font.size.sm, color: colors.textMuted, fontWeight: font.weight.semibold },
});
