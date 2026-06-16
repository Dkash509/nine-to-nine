import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Linking } from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../theme/theme';
import { Button } from '../components/Button';
import { Pill } from '../components/Pill';
import { isSupabaseConfigured } from '../config/env';
import { getPaymentForOrder, verifyPayment, getProofSignedUrl } from '../services/paymentsData';
import type { PaymentRow, PaymentRecordStatus } from '../types/database';

export function PaymentVerifyCard({ orderId, onChanged }: { orderId: string; onChanged?: () => void }) {
  const [pay, setPay] = useState<PaymentRow | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (isSupabaseConfigured) setPay(await getPaymentForOrder(orderId));
  }, [orderId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!isSupabaseConfigured || !pay) return null;

  const verify = async (ok: boolean) => {
    setBusy(true);
    await verifyPayment(pay.id, ok);
    await load();
    onChanged?.();
    setBusy(false);
  };

  const viewProof = async () => {
    if (!pay.proof_url) return;
    const url = await getProofSignedUrl(pay.proof_url);
    if (url) Linking.openURL(url);
  };

  const isCash = pay.method === 'cod';

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title}>Payment</Text>
        <Pill label={pay.status} tone={tone(pay.status)} />
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>{methodLabel(pay.method)}</Text>
        <Text style={styles.amount}>{ZMW(Number(pay.amount))}</Text>
      </View>

      {isCash ? (
        <Text style={styles.note}>Cash on delivery. The rider collects on arrival.</Text>
      ) : pay.proof_url ? (
        <Button label="View payment proof" variant="secondary" full onPress={viewProof} />
      ) : (
        <Text style={styles.note}>Customer has not uploaded proof yet.</Text>
      )}

      {!isCash && pay.status !== 'verified' && (
        <View style={{ gap: spacing.sm }}>
          <Button label="Mark as paid" full loading={busy} onPress={() => verify(true)} />
          <Button label="Reject payment" variant="ghost" full onPress={() => verify(false)} />
        </View>
      )}
    </View>
  );
}

function methodLabel(method: PaymentRow['method']): string {
  return method === 'airtel' ? 'Airtel Money' : method === 'mtn' ? 'MTN MoMo' : 'Cash on delivery';
}

function tone(status: PaymentRecordStatus): 'primary' | 'success' | 'warning' | 'neutral' | 'danger' {
  if (status === 'verified') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'submitted') return 'warning';
  return 'neutral';
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: font.size.lg, fontWeight: font.weight.black, color: colors.text, letterSpacing: -0.3 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  amount: { fontSize: font.size.lg, fontWeight: font.weight.black, color: colors.primary },
  note: { fontSize: font.size.sm, color: colors.textMuted },
});
