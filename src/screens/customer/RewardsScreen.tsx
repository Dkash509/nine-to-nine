import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { colors, font, radius, spacing, shadow } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { Pill } from '../../components/Pill';
import { GiftIcon, SparkleIcon, TagIcon } from '../../components/Icon';
import { useSession } from '../../store/session';
import { useOrders } from '../../store/orders';
import { useLoyalty } from '../../store/loyalty';
import { REWARDS, nextReward, type Reward } from '../../data/rewards';

export function RewardsScreen({ onBack }: { onBack: () => void }) {
  const phone = useSession((s) => s.customerPhone);
  const earned = useOrders((s) => s.loyaltyFor(phone));
  const redeemedPoints = useLoyalty((s) => s.redeemedPoints);
  const vouchers = useLoyalty((s) => s.vouchers);
  const redeem = useLoyalty((s) => s.redeem);

  const available = Math.max(0, earned - redeemedPoints);
  const upcoming = nextReward(available);
  const progress = upcoming ? Math.min(1, available / upcoming.pointsCost) : 1;

  const onRedeem = (reward: Reward) => {
    if (available < reward.pointsCost) {
      Alert.alert('Not enough points', `You need ${reward.pointsCost - available} more points.`);
      return;
    }
    Alert.alert('Redeem reward', `Use ${reward.pointsCost} points for ${reward.title}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Redeem',
        onPress: () => {
          const voucher = redeem(reward);
          Alert.alert(
            'Reward redeemed',
            `Your code is ${voucher.code}. Apply it at checkout.`
          );
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Loyalty rewards" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: 48 }}>
        {/* Points hero */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <SparkleIcon size={28} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroLabel}>AVAILABLE POINTS</Text>
            <Text style={styles.heroValue}>{available}</Text>
            <Text style={styles.heroSub}>Earn 1 point for every K10 you spend.</Text>
          </View>
        </View>

        {/* Progress to next reward */}
        {upcoming && (
          <View style={styles.progressCard}>
            <View style={styles.progressTop}>
              <Text style={styles.progressTitle}>Next reward</Text>
              <Pill label={`${upcoming.pointsCost} pts`} tone="primary" />
            </View>
            <Text style={styles.progressReward}>{upcoming.title}</Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
            </View>
            <Text style={styles.progressHint}>
              {available} of {upcoming.pointsCost} points
            </Text>
          </View>
        )}

        {/* Vouchers */}
        {vouchers.length > 0 && (
          <View style={{ gap: spacing.sm }}>
            <Text style={styles.sectionTitle}>My vouchers</Text>
            {vouchers.map((v) => (
              <View key={v.id} style={[styles.voucher, v.used && { opacity: 0.5 }]}>
                <TagIcon size={22} color={colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.voucherLabel}>{v.label}</Text>
                  <Text style={styles.voucherCode}>{v.code}</Text>
                </View>
                <Pill label={v.used ? 'Used' : 'Ready'} tone={v.used ? 'neutral' : 'success'} />
              </View>
            ))}
          </View>
        )}

        {/* Catalog */}
        <View style={{ gap: spacing.sm }}>
          <Text style={styles.sectionTitle}>Rewards catalog</Text>
          {REWARDS.map((reward) => {
            const affordable = available >= reward.pointsCost;
            return (
              <View key={reward.id} style={styles.rewardCard}>
                <View style={styles.rewardIcon}>
                  <GiftIcon size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rewardTitle}>{reward.title}</Text>
                  <Text style={styles.rewardDesc}>{reward.description}</Text>
                </View>
                <View style={styles.rewardAction}>
                  <Text style={styles.rewardCost}>{reward.pointsCost} pts</Text>
                  <Button
                    label="Redeem"
                    size="sm"
                    variant={affordable ? 'primary' : 'secondary'}
                    disabled={!affordable}
                    onPress={() => onRedeem(reward)}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadow.raised,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: { fontSize: font.size.xs, color: colors.primaryLight, fontWeight: font.weight.bold, letterSpacing: 1 },
  heroValue: {
    fontSize: font.size.display,
    color: colors.white,
    fontWeight: font.weight.black,
    letterSpacing: -1,
    lineHeight: 44,
  },
  heroSub: { fontSize: font.size.sm, color: 'rgba(255,255,255,0.85)' },
  progressCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { fontSize: font.size.sm, color: colors.textMuted, fontWeight: font.weight.bold, textTransform: 'uppercase', letterSpacing: 0.6 },
  progressReward: { fontSize: font.size.lg, fontWeight: font.weight.black, color: colors.text },
  track: {
    height: 10,
    backgroundColor: colors.primarySoft,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 4,
  },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 5 },
  progressHint: { fontSize: font.size.xs, color: colors.textMuted },
  sectionTitle: {
    fontSize: font.size.lg,
    fontWeight: font.weight.black,
    color: colors.text,
    letterSpacing: -0.3,
  },
  voucher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  voucherLabel: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.text },
  voucherCode: { fontSize: font.size.sm, color: colors.textMuted, fontWeight: font.weight.semibold },
  rewardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  rewardIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardTitle: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.text },
  rewardDesc: { fontSize: font.size.xs, color: colors.textMuted, marginTop: 2, lineHeight: 16 },
  rewardAction: { alignItems: 'flex-end', gap: 6 },
  rewardCost: { fontSize: font.size.sm, fontWeight: font.weight.black, color: colors.primary },
});
