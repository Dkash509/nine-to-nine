import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, StatusBar, Switch, Alert } from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { ListRow } from '../../components/ListRow';
import { BikeIcon, UserIcon, PhoneIcon, InfoIcon, LogOutIcon, TargetIcon } from '../../components/Icon';
import { useAuth } from '../../store/auth';
import { setRiderOnline } from '../../services/riderLocation';
import { APP_VERSION } from '../../config/env';

export function RiderSettings() {
  const profile = useAuth((s) => s.profile);
  const signOut = useAuth((s) => s.signOut);
  const [online, setOnline] = useState(true);

  const toggleOnline = (value: boolean) => {
    setOnline(value);
    void setRiderOnline(value);
  };

  const confirmSignOut = () => {
    Alert.alert('Log out', 'Sign out of the rider app?', [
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
            <BikeIcon size={28} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{profile?.full_name || 'Rider'}</Text>
            <Text style={styles.profileRole}>9TO9 delivery rider</Text>
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={styles.groupTitle}>Availability</Text>
          <ListRow
            icon={<TargetIcon size={20} color={online ? colors.success : colors.textMuted} />}
            title="Online for deliveries"
            subtitle={online ? 'You can receive assignments' : 'You are offline'}
            right={
              <Switch
                value={online}
                onValueChange={toggleOnline}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.white}
              />
            }
          />
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={styles.groupTitle}>Profile</Text>
          {profile?.phone ? (
            <ListRow icon={<PhoneIcon size={20} color={colors.primary} />} title="Phone" right={<Text style={styles.value}>{profile.phone}</Text>} />
          ) : null}
          {profile?.email ? (
            <ListRow icon={<UserIcon size={20} color={colors.primary} />} title="Email" right={<Text style={styles.value}>{profile.email}</Text>} />
          ) : null}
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
