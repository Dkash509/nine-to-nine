import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { colors, font, radius, spacing, ZMW } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { PhoneIcon, PinIcon, MoneyIcon, TagIcon } from '../../components/Icon';
import { PaymentLogo } from '../../components/PaymentLogo';
import { useCart } from '../../store/cart';
import { useOrders } from '../../store/orders';
import { useSession } from '../../store/session';
import { useAuth } from '../../store/auth';
import { usePreferences } from '../../store/preferences';
import { useLoyalty } from '../../store/loyalty';
import { isSupabaseConfigured } from '../../config/env';
import { createCustomerOrder } from '../../services/customerOrders';
import { startPayment } from '../../services/payments';
import { MENU } from '../../data/menu';
import { findPromoByCode, computeDiscount, automaticPromotions } from '../../data/promotions';
import { SHOP } from '../../data/shop';
import { estimateDelivery } from '../../utils/distance';
import type { PaymentMethod } from '../../store/types';

const DELIVERY_FEE = 25; // fallback when no map location is selected

type AppliedDiscount = { code: string; label: string; amount: number; voucher: boolean };

type Props = {
  onBack: () => void;
  onPlaced: (orderId: string) => void;
  onPickLocation: () => void;
};

export function CheckoutScreen({ onBack, onPlaced, onPickLocation }: Props) {
  const customerName = useSession((s) => s.customerName);
  const customerPhone = useSession((s) => s.customerPhone);
  const savedAddress = useSession((s) => s.savedAddress);
  const setCustomer = useSession((s) => s.setCustomer);
  const setAddress = useSession((s) => s.setAddress);
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.subtotal());
  const clearCart = useCart((s) => s.clear);
  const place = useOrders((s) => s.place);
  const addresses = usePreferences((s) => s.addresses);
  const defaultAddressId = usePreferences((s) => s.defaultAddressId);
  const vouchers = useLoyalty((s) => s.vouchers);
  const markVoucherUsed = useLoyalty((s) => s.markVoucherUsed);
  const userId = useAuth((s) => s.userId);
  const [placing, setPlacing] = useState(false);

  const defaultAddr = addresses.find((a) => a.id === defaultAddressId);

  const [name, setName] = useState(customerName);
  const [phone, setPhone] = useState(customerPhone || '+260 ');
  const [address, setAddressLocal] = useState(defaultAddr?.address ?? savedAddress);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    defaultAddr ? { lat: defaultAddr.lat, lng: defaultAddr.lng } : null
  );
  const [notes, setNotes] = useState('');
  const [pay, setPay] = useState<PaymentMethod>('airtel');
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState<AppliedDiscount | null>(null);

  // Best automatic promotion (daily special, etc.) applies when no code is entered.
  const autoPromo = automaticPromotions()
    .map((p) => ({ p, amount: computeDiscount(p, subtotal) }))
    .filter((x) => x.amount > 0)
    .sort((a, b) => b.amount - a.amount)[0];

  const discount: AppliedDiscount | null =
    applied ??
    (autoPromo
      ? { code: autoPromo.p.id, label: autoPromo.p.title, amount: autoPromo.amount, voucher: false }
      : null);

  const estimate = coords ? estimateDelivery(SHOP.coordinates, coords) : null;
  const deliveryFee = estimate ? estimate.fee : DELIVERY_FEE;
  const discountAmount = discount?.amount ?? 0;
  const total = Math.max(0, subtotal - discountAmount) + deliveryFee;
  const loyaltyEarned = Math.floor(total / 10);
  const prepMinutes = items.reduce((max, i) => {
    const m = MENU.find((x) => x.id === i.itemId)?.prepMinutes ?? 8;
    return Math.max(max, m);
  }, 8);

  const applyCode = () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    const promo = findPromoByCode(trimmed);
    if (promo && promo.code) {
      const amount = computeDiscount(promo, subtotal);
      if (amount <= 0) {
        Alert.alert('Not eligible', `Spend at least K${promo.minSubtotal} to use ${promo.code}.`);
        return;
      }
      setApplied({ code: promo.code, label: promo.title, amount, voucher: false });
      return;
    }
    const voucher = vouchers.find(
      (v) => !v.used && v.code.toUpperCase() === trimmed.toUpperCase()
    );
    if (voucher) {
      const amount =
        voucher.type === 'percent'
          ? Math.min(Math.round((subtotal * voucher.value) / 100), subtotal)
          : Math.min(voucher.value, subtotal);
      setApplied({ code: voucher.code, label: voucher.label, amount, voucher: true });
      return;
    }
    Alert.alert('Invalid code', 'That code is not valid or has expired.');
  };

  const submit = async () => {
    if (!name.trim() || phone.replace(/\D/g, '').length < 9 || !address.trim()) {
      Alert.alert('Almost there', 'Add your name, phone (with +260), and delivery address.');
      return;
    }
    setCustomer(name.trim(), phone.trim());
    setAddress(address.trim());
    if (discount?.voucher) markVoucherUsed(discount.code);

    // Live: write the order to Supabase so the kitchen and rider see it.
    if (isSupabaseConfigured) {
      setPlacing(true);
      const id = await createCustomerOrder({
        userId,
        name: name.trim(),
        phone: phone.trim(),
        items,
        subtotal,
        deliveryFee,
        total,
        discount: discountAmount,
        payment: pay,
        address: address.trim(),
        notes: notes.trim() || undefined,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      if (!id) {
        setPlacing(false);
        Alert.alert('Could not place order', 'Please check your connection and try again.');
        return;
      }
      // Record the payment via the provider abstraction (manual now, API later).
      try {
        await startPayment({
          orderId: id,
          method: pay,
          amount: total,
          currency: 'ZMW',
          customerPhone: phone.trim(),
        });
      } catch {
        // The order is placed; the payment record can be retried.
      }
      setPlacing(false);
      clearCart();
      onPlaced(id);
      return;
    }

    // Local mode: keep the order on device.
    const order = place({
      customerName: name.trim(),
      customerPhone: phone.trim(),
      items,
      subtotal,
      deliveryFee,
      total,
      payment: pay,
      address: {
        label: 'Delivery',
        fullAddress: address.trim(),
        notes: notes.trim(),
        lat: coords?.lat,
        lng: coords?.lng,
      },
      prepMinutes,
      loyaltyEarned,
    });
    clearCart();
    onPlaced(order.id);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Checkout" subtitle="One last step" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 180, gap: spacing.lg }}>
        <Field
          label="Your name"
          icon={<PinIcon size={18} color={colors.primary} />}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Mwila Banda"
        />
        <Field
          label="Mobile number"
          icon={<PhoneIcon size={18} color={colors.primary} />}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+260 9XX XXX XXX"
        />
        <View>
          <View style={styles.savedHeader}>
            <Text style={styles.fieldLabel}>Saved locations</Text>
            <Pressable onPress={onPickLocation} hitSlop={6}>
              <Text style={styles.pinLink}>Pin on map</Text>
            </Pressable>
          </View>
          {addresses.length > 0 ? (
            <View style={styles.chipRow}>
              {addresses.map((a) => {
                const active = coords?.lat === a.lat && coords?.lng === a.lng;
                return (
                  <Pressable
                    key={a.id}
                    onPress={() => {
                      setAddressLocal(a.address);
                      setCoords({ lat: a.lat, lng: a.lng });
                    }}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <PinIcon size={14} color={active ? colors.white : colors.primary} />
                    <Text style={[styles.chipText, active && { color: colors.white }]}>{a.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Text style={styles.noSaved}>No saved locations yet. Pin one on the map.</Text>
          )}
        </View>
        <Field
          label="Delivery address"
          icon={<PinIcon size={18} color={colors.primary} />}
          value={address}
          onChangeText={setAddressLocal}
          placeholder="Street, area, landmark"
          multiline
        />
        <Field
          label="Notes for rider (optional)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Gate code, building colour…"
          multiline
        />

        <View>
          <Text style={styles.sectionLabel}>Payment</Text>
          <View style={{ gap: spacing.sm }}>
            <PaymentOption
              label="Airtel Money"
              sub="Pay to the shop line, then upload proof"
              active={pay === 'airtel'}
              onPress={() => setPay('airtel')}
              method="airtel"
            />
            <PaymentOption
              label="MTN Mobile Money"
              sub="Pay to the shop line, then upload proof"
              active={pay === 'mtn'}
              onPress={() => setPay('mtn')}
              method="mtn"
            />
            <PaymentOption
              label="Cash on delivery"
              sub="Pay the rider when food arrives"
              active={pay === 'cod'}
              onPress={() => setPay('cod')}
              method="cod"
            />
          </View>
        </View>

        <View>
          <Text style={styles.sectionLabel}>Promo or voucher code</Text>
          {discount && discount.voucher === false && applied === null ? (
            <View style={styles.autoPromo}>
              <TagIcon size={18} color={colors.primary} />
              <Text style={styles.autoPromoText}>{discount.label} applied automatically</Text>
            </View>
          ) : applied ? (
            <View style={styles.appliedRow}>
              <TagIcon size={18} color={colors.success} />
              <Text style={styles.appliedText}>
                {applied.code} applied ({ZMW(applied.amount)} off)
              </Text>
              <Pressable onPress={() => setApplied(null)} hitSlop={8}>
                <Text style={styles.removeCode}>Remove</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.codeRow}>
              <TextInput
                value={code}
                onChangeText={setCode}
                placeholder="Enter code"
                placeholderTextColor={colors.textSubtle}
                autoCapitalize="characters"
                style={styles.codeInput}
              />
              <Button label="Apply" variant="secondary" onPress={applyCode} />
            </View>
          )}
        </View>

        <View style={styles.summary}>
          <SummaryRow label="Subtotal" value={ZMW(subtotal)} />
          {discountAmount > 0 && (
            <SummaryRow label={`Discount (${discount?.label})`} value={`-${ZMW(discountAmount)}`} />
          )}
          <SummaryRow
            label={estimate ? `Delivery (${estimate.km} km, ~${estimate.minutes} min)` : 'Express delivery'}
            value={ZMW(deliveryFee)}
          />
          <SummaryRow label="Loyalty points earned" value={`+${loyaltyEarned} pts`} />
          <View style={styles.divider} />
          <SummaryRow label="Total" value={ZMW(total)} bold />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.footerLabel}>Total</Text>
          <Text style={styles.footerPrice}>{ZMW(total)}</Text>
        </View>
        <Button
          label="Place order"
          size="lg"
          loading={placing}
          onPress={submit}
          iconLeft={<MoneyIcon size={20} color={colors.white} />}
        />
      </View>
    </SafeAreaView>
  );
}

function Field({
  label,
  icon,
  multiline,
  ...rest
}: {
  label: string;
  icon?: React.ReactNode;
  multiline?: boolean;
} & React.ComponentProps<typeof TextInput>) {
  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.fieldWrap, multiline && { minHeight: 70, alignItems: 'flex-start', paddingTop: spacing.md }]}>
        {icon}
        <TextInput
          placeholderTextColor={colors.textSubtle}
          {...rest}
          multiline={multiline}
          style={[styles.input, multiline && { textAlignVertical: 'top' }]}
        />
      </View>
    </View>
  );
}

function PaymentOption({
  label,
  sub,
  active,
  onPress,
  method,
}: {
  label: string;
  sub: string;
  active: boolean;
  onPress: () => void;
  method: PaymentMethod;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.payOpt,
        active && { borderColor: colors.primary, backgroundColor: colors.primarySoft },
      ]}
    >
      <PaymentLogo method={method} active={active} />
      <View style={{ flex: 1 }}>
        <Text style={styles.payLabel}>{label}</Text>
        <Text style={styles.paySub}>{sub}</Text>
      </View>
      <View
        style={[
          styles.radio,
          active && { borderColor: colors.primary, backgroundColor: colors.primary },
        ]}
      >
        {active && <View style={styles.radioInner} />}
      </View>
    </Pressable>
  );
}

function SummaryRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.sumRow}>
      <Text style={bold ? styles.sumLabelBold : styles.sumLabel}>{label}</Text>
      <Text style={bold ? styles.sumValueBold : styles.sumValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  sectionLabel: {
    fontSize: font.size.lg,
    fontWeight: font.weight.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  savedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  pinLink: { fontSize: font.size.sm, color: colors.primary, fontWeight: font.weight.bold },
  noSaved: { fontSize: font.size.sm, color: colors.textMuted },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: font.size.sm, fontWeight: font.weight.bold, color: colors.text },
  codeRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  codeInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 48,
    fontSize: font.size.md,
    color: colors.text,
    letterSpacing: 1,
  },
  autoPromo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  autoPromoText: { fontSize: font.size.sm, color: colors.primaryDark, fontWeight: font.weight.semibold },
  appliedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#E1F7EC',
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  appliedText: { flex: 1, fontSize: font.size.sm, color: '#0F7A4A', fontWeight: font.weight.bold },
  removeCode: { fontSize: font.size.sm, color: colors.danger, fontWeight: font.weight.bold },
  fieldLabel: {
    fontSize: font.size.sm,
    fontWeight: font.weight.semibold,
    color: colors.textMuted,
    marginBottom: 6,
  },
  fieldWrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: font.size.md,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  payOpt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  payDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payLabel: {
    fontSize: font.size.md,
    fontWeight: font.weight.bold,
    color: colors.text,
  },
  paySub: { fontSize: font.size.xs, color: colors.textMuted, marginTop: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.white,
  },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumLabel: { fontSize: font.size.md, color: colors.textMuted },
  sumValue: { fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  sumLabelBold: { fontSize: font.size.lg, color: colors.text, fontWeight: font.weight.bold },
  sumValueBold: { fontSize: font.size.xl, color: colors.primary, fontWeight: font.weight.black },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footerLabel: { fontSize: font.size.xs, color: colors.textMuted, fontWeight: font.weight.semibold, textTransform: 'uppercase', letterSpacing: 0.8 },
  footerPrice: {
    fontSize: font.size.xxl,
    fontWeight: font.weight.black,
    color: colors.text,
    letterSpacing: -0.4,
  },
});
