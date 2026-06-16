import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, StatusBar, Alert } from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { ListRow } from '../../components/ListRow';
import { ChefIcon, UserIcon, PhoneIcon, MailIcon, InfoIcon, LogOutIcon } from '../../components/Icon';
import { useAuth } from '../../store/auth';
import { roleLabel } from '../roles';
import { APP_VERSION } from '../../config/env';

export function StaffSettings() {
  const profile = useAuth((s) => s.profile);
  const signOut = useAuth((s) => s.signOut);

  const confirmSignOut = () => {
    Alert.alert('Log out', 'Sign out of the staff app?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <ChefIcon size={28} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{profile?.full_name || 'Staff member'}</Text>
            <Text style={styles.profileRole}>{profile ? roleLabel(profile.role) : 'Kitchen'}</Text>
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={styles.groupTitle}>Profile</Text>
          {profile?.email ? (
            <ListRow icon={<MailIcon size={20} color={colors.primary} />} title="Email" right={<Text style={styles.value}>{profile.email}</Text>} />
          ) : null}
          {profile?.phone ? (
            <ListRow icon={<PhoneIcon size={20} color={colors.primary} />} title="Phone" right={<Text style={styles.value}>{profile.phone}</Text>} />
          ) : null}
          <ListRow icon={<UserIcon size={20} color={colors.primary} />} title="Role" right={<Text style={styles.value}>{profile ? roleLabel(profile.role) : ''}</Text>} />
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={styles.groupTitle}>About</Text>
          <ListRow icon={<InfoIcon size={20} color={colors.textMuted} />} title="App version" right={<Text style={styles.value}>{APP_VERSION}</Text>} />
        </View>

        <ListRow
          icon={<LogOutIcon size={20} color={colors.danger} />}
          title="Log out"
          danger
          onPress={confirmSignOut}
          right={null}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: font.size.xxl, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.5 },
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
  profileName: { fontSize: font.size.xl, fontWeight: font.weight.black, color: colors.white, letterSpacing: -0.3 },
  profileRole: { fontSize: font.size.sm, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  groupTitle: { fontSize: font.size.sm, fontWeight: font.weight.bold, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginLeft: spacing.xs },
  value: { fontSize: font.size.sm, color: colors.textMuted, fontWeight: font.weight.semibold },
});
