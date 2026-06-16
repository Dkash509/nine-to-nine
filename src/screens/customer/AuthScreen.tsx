import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  SafeAreaView,
  StatusBar,
  Pressable,
  Alert,
} from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { SparkleIcon } from '../../components/Icon';
import { registerCustomer, signIn, signInWithProvider, type OAuthProvider } from '../../services/auth';
import { authProviders } from '../../config/env';

type Mode = 'signin' | 'register';

const PROVIDER_LABEL: Record<OAuthProvider, string> = {
  google: 'Continue with Google',
  apple: 'Continue with Apple',
};

export function AuthScreen({ onBack, forced }: { onBack: () => void; forced?: boolean }) {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [oauthBusy, setOauthBusy] = useState<OAuthProvider | null>(null);

  const continueWith = async (provider: OAuthProvider) => {
    setOauthBusy(provider);
    const result = await signInWithProvider(provider);
    setOauthBusy(null);
    if (!result.ok) {
      Alert.alert('Could not sign in', result.message);
      return;
    }
    onBack();
  };

  const submit = async () => {
    if (!email.trim() || password.length < 6) {
      Alert.alert('Check your details', 'Enter an email and a password of at least 6 characters.');
      return;
    }
    setBusy(true);
    if (mode === 'register') {
      const result = await registerCustomer({ email, password, fullName, phone });
      setBusy(false);
      if (!result.ok) {
        Alert.alert('Could not register', result.message);
        return;
      }
      Alert.alert('Almost done', 'Check your email to confirm your account, then sign in.');
      setMode('signin');
      return;
    }
    const result = await signIn(email, password);
    setBusy(false);
    if (!result.ok) {
      Alert.alert('Could not sign in', result.message);
      return;
    }
    onBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title={mode === 'signin' ? 'Sign in' : 'Create account'} onBack={forced ? undefined : onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <View style={styles.hero}>
          <SparkleIcon size={28} color={colors.primary} />
          <Text style={styles.heroText}>
            Sync your orders, addresses, and loyalty points across every device.
          </Text>
        </View>

        {mode === 'register' && (
          <>
            <Field label="Full name" value={fullName} onChangeText={setFullName} placeholder="e.g. Mwila Banda" />
            <Field
              label="Phone number"
              value={phone}
              onChangeText={setPhone}
              placeholder="+260 9XX XXX XXX"
              keyboardType="phone-pad"
            />
          </>
        )}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          secureTextEntry
        />

        <Button
          label={mode === 'signin' ? 'Sign in' : 'Create account'}
          full
          size="lg"
          loading={busy}
          onPress={submit}
        />

        {authProviders.length > 0 && (
          <>
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>
            {authProviders.map((provider) => (
              <Button
                key={provider}
                label={PROVIDER_LABEL[provider]}
                variant="secondary"
                full
                loading={oauthBusy === provider}
                disabled={oauthBusy !== null}
                onPress={() => continueWith(provider)}
              />
            ))}
          </>
        )}

        <Pressable onPress={() => setMode(mode === 'signin' ? 'register' : 'signin')} hitSlop={8}>
          <Text style={styles.switch}>
            {mode === 'signin'
              ? 'New here? Create an account'
              : 'Already have an account? Sign in'}
          </Text>
        </Pressable>
      </ScrollView>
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
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  heroText: { flex: 1, fontSize: font.size.sm, color: colors.text, lineHeight: 20 },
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
  switch: {
    textAlign: 'center',
    color: colors.primary,
    fontWeight: font.weight.bold,
    fontSize: font.size.md,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textSubtle, fontSize: font.size.sm, fontWeight: font.weight.semibold },
});
