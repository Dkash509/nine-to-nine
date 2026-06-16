import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { Button } from '../../components/Button';
import { BrandMark } from '../../components/BrandMark';
import { signIn } from '../../services/auth';

export function StaffLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || password.length < 6) {
      Alert.alert('Check your details', 'Enter your staff email and password.');
      return;
    }
    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);
    if (!result.ok) {
      Alert.alert('Could not sign in', result.message);
    }
    // On success the auth store updates and the staff app advances automatically.
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.wrap}
      >
        <View style={styles.heroIcon}>
          <BrandMark size={88} />
        </View>
        <Text style={styles.brand}>9TO9 Staff</Text>
        <Text style={styles.sub}>Kitchen and manager access only.</Text>

        <View style={styles.form}>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@9to9.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
          />
          <Button label="Sign in" full size="lg" loading={busy} onPress={submit} />
        </View>

        <Text style={styles.footer}>
          Staff accounts are created by the owner. Contact your manager for access.
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  ...rest
}: { label: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.textSubtle} {...rest} style={styles.input} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  wrap: { flex: 1, padding: spacing.xl, justifyContent: 'center', gap: spacing.md },
  heroIcon: {
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  brand: {
    fontSize: font.size.display,
    fontWeight: font.weight.black,
    color: colors.text,
    letterSpacing: -1,
  },
  sub: { fontSize: font.size.md, color: colors.textMuted, marginBottom: spacing.xl },
  form: { gap: spacing.lg },
  label: {
    fontSize: font.size.sm,
    fontWeight: font.weight.semibold,
    color: colors.textMuted,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 52,
    fontSize: font.size.md,
    color: colors.text,
  },
  footer: {
    textAlign: 'center',
    color: colors.textSubtle,
    fontSize: font.size.xs,
    marginTop: spacing.xl,
    lineHeight: 18,
  },
});
