import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { UserIcon, PhoneIcon } from '../../components/Icon';
import { useSession } from '../../store/session';
import { useAuth } from '../../store/auth';
import { updateProfile } from '../../services/auth';

export function ProfileScreen({ onBack }: { onBack: () => void }) {
  const customerName = useSession((s) => s.customerName);
  const customerPhone = useSession((s) => s.customerPhone);
  const setCustomer = useSession((s) => s.setCustomer);

  const userId = useAuth((s) => s.userId);
  const refreshProfile = useAuth((s) => s.refreshProfile);

  const [name, setName] = useState(customerName);
  const [phone, setPhone] = useState(customerPhone);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Add your name', 'Please enter your name.');
      return;
    }
    setSaving(true);
    setCustomer(name.trim(), phone.trim());
    if (userId) {
      const result = await updateProfile(userId, { full_name: name.trim(), phone: phone.trim() });
      if (!result.ok) {
        setSaving(false);
        Alert.alert('Could not sync', result.message);
        return;
      }
      await refreshProfile();
    }
    setSaving(false);
    onBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="My profile" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Field
          label="Full name"
          icon={<UserIcon size={18} color={colors.primary} />}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Mwila Banda"
        />
        <Field
          label="Phone number"
          icon={<PhoneIcon size={18} color={colors.primary} />}
          value={phone}
          onChangeText={setPhone}
          placeholder="+260 9XX XXX XXX"
          keyboardType="phone-pad"
        />
        <Button label="Save changes" full size="lg" loading={saving} onPress={save} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({
  label,
  icon,
  ...rest
}: { label: string; icon?: React.ReactNode } & React.ComponentProps<typeof TextInput>) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.field}>
        {icon}
        <TextInput placeholderTextColor={colors.textSubtle} {...rest} style={styles.input} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  label: {
    fontSize: font.size.sm,
    fontWeight: font.weight.semibold,
    color: colors.textMuted,
    marginBottom: 6,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 52,
  },
  input: { flex: 1, fontSize: font.size.md, color: colors.text },
});
