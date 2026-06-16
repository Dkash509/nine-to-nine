import React from 'react';
import { Text, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import { colors, font, spacing } from '../../theme/theme';
import { Header } from '../../components/Header';
import { SHOP } from '../../data/shop';
import type { InfoKind } from './SettingsScreen';

const CONTENT: Record<InfoKind, { title: string; body: string[] }> = {
  about: {
    title: 'About 9TO9',
    body: [
      `${SHOP.name} serves fresh shawarma and platters in Zambia. ${SHOP.tagline}`,
      `Open daily ${SHOP.hours}. Order ahead and we deliver straight to your door.`,
      'This app lets you browse the menu, order, track delivery in real time, and earn loyalty points on every order.',
    ],
  },
  privacy: {
    title: 'Privacy policy',
    body: [
      'Last updated: June 2026.',
      'We collect only what we need to take and deliver your order: your name, phone number, delivery address, and approximate location when you choose a delivery point on the map.',
      'Your contact details are shared with our kitchen and delivery riders solely to fulfil your order. Payment confirmations you upload are stored privately and seen only by our staff for verification. We do not sell your data or share it for advertising.',
      'Order history and loyalty points are stored securely on our servers. Access is protected so only you and authorised 9TO9 staff can see your records.',
      `To delete your account and all associated data, contact us on ${SHOP.phoneDisplay} or reply to any order message. We action deletion requests within 30 days.`,
    ],
  },
  terms: {
    title: 'Terms and conditions',
    body: [
      'Orders are confirmed once accepted by the kitchen. Prices are in Zambian Kwacha and include applicable taxes.',
      'Delivery times are estimates and may vary with distance and demand. Payment is due on delivery for cash orders.',
      'Loyalty points have no cash value and may be adjusted or expired at the discretion of 9TO9 Shawarma.',
    ],
  },
};

export function InfoScreen({ kind, onBack }: { kind: InfoKind; onBack: () => void }) {
  const content = CONTENT[kind];
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title={content.title} onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        {content.body.map((paragraph, i) => (
          <Text key={i} style={styles.paragraph}>
            {paragraph}
          </Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  paragraph: {
    fontSize: font.size.md,
    color: colors.text,
    lineHeight: 24,
  },
});
