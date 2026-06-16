import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Image,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { PaymentLogo } from '../../components/PaymentLogo';
import { SHOP } from '../../data/shop';
import { uploadProof } from '../../services/paymentsData';
import type { PaymentMethod } from '../../store/types';

export function PaymentProofScreen({
  orderId,
  method,
  amount,
  onBack,
}: {
  orderId: string;
  method: PaymentMethod;
  amount: number;
  onBack: () => void;
}) {
  const [uri, setUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const brand = method === 'airtel' ? 'Airtel Money' : 'MTN Mobile Money';

  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo access to attach your confirmation.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
    });
    if (!result.canceled) setUri(result.assets[0].uri);
  };

  const submit = async () => {
    if (!uri) {
      Alert.alert('No image', 'Choose your payment confirmation first.');
      return;
    }
    setBusy(true);
    const path = await uploadProof(orderId, uri);
    setBusy(false);
    if (!path) {
      Alert.alert('Upload failed', 'Please check your connection and try again.');
      return;
    }
    Alert.alert('Proof submitted', 'The kitchen will verify your payment shortly.', [
      { text: 'OK', onPress: onBack },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Payment proof" subtitle={brand} onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <View style={styles.instr}>
          <PaymentLogo method={method} size={48} active />
          <Text style={styles.instrText}>
            Send {ZMW(amount)} to {SHOP.phoneDisplay} via {brand}, then attach your confirmation
            screenshot.
          </Text>
        </View>

        {uri ? (
          <Image source={{ uri }} style={styles.preview} resizeMode="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>No image chosen yet</Text>
          </View>
        )}

        <Button
          label={uri ? 'Choose a different image' : 'Choose confirmation image'}
          variant="secondary"
          full
          onPress={pick}
        />
        <Button label="Submit proof" full size="lg" loading={busy} disabled={!uri} onPress={submit} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  instr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  instrText: { flex: 1, fontSize: font.size.sm, color: colors.text, lineHeight: 20 },
  preview: {
    width: '100%',
    height: 320,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
  },
  placeholder: {
    width: '100%',
    height: 200,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  placeholderText: { color: colors.textMuted, fontSize: font.size.sm },
});
