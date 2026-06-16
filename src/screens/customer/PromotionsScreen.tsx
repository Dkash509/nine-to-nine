import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Pill } from '../../components/Pill';
import { Empty } from '../../components/Empty';
import { TagIcon } from '../../components/Icon';
import { activePromotions } from '../../data/promotions';

export function PromotionsScreen({ onBack }: { onBack: () => void }) {
  const promos = activePromotions();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Offers and promotions" onBack={onBack} />
      {promos.length === 0 ? (
        <Empty
          icon={<TagIcon size={32} color={colors.primary} />}
          title="No active offers"
          subtitle="Check back soon for daily specials and discounts."
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          {promos.map((p) => (
            <View key={p.id} style={styles.card}>
              <View style={styles.iconWrap}>
                <TagIcon size={24} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>{p.title}</Text>
                  {p.code ? <Pill label={p.code} tone="primary" /> : <Pill label="Auto" tone="success" />}
                </View>
                <Text style={styles.desc}>{p.description}</Text>
                <Text style={styles.value}>
                  {p.type === 'percentage' ? `${p.value}% off` : `K${p.value} off`}
                  {p.minSubtotal ? ` on K${p.minSubtotal}+` : ''}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 4 },
  title: { fontSize: font.size.lg, fontWeight: font.weight.bold, color: colors.text },
  desc: { fontSize: font.size.sm, color: colors.textMuted, lineHeight: 19 },
  value: { fontSize: font.size.sm, color: colors.primary, fontWeight: font.weight.black, marginTop: 6 },
});
