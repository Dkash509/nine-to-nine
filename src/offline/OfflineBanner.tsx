import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, spacing } from '../theme/theme';
import { useNetwork } from './network';
import { useOutbox } from './outbox';

// Height of the visible bar below the safe-area inset. App roots pad their
// content by this amount so the absolutely-positioned banner never leaves a gap.
export const BANNER_BODY_HEIGHT = 30;

export function useBannerVisible(): boolean {
  const isOnline = useNetwork((s) => s.isOnline);
  const pending = useOutbox((s) => s.ops.length);
  return !isOnline || pending > 0;
}

// Top overlay. Fills the safe-area inset with its colour (so text clears the
// notch) and occupies BANNER_BODY_HEIGHT below it. Absolutely positioned so the
// app root can reserve exactly that space without a double-inset gap.
export function OfflineBanner() {
  const isOnline = useNetwork((s) => s.isOnline);
  const pending = useOutbox((s) => s.ops.length);
  const insets = useSafeAreaInsets();

  if (isOnline && pending === 0) return null;

  const offline = !isOnline;
  return (
    <View style={[styles.bar, { paddingTop: insets.top }, offline ? styles.offline : styles.syncing]}>
      <View style={styles.body}>
        <View style={[styles.dot, { backgroundColor: offline ? colors.warning : colors.accent }]} />
        <Text style={styles.text}>
          {offline
            ? 'You are offline. Changes are saved and will sync.'
            : `Back online. Syncing ${pending} change${pending === 1 ? '' : 's'}...`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  body: {
    height: BANNER_BODY_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  offline: { backgroundColor: colors.text },
  syncing: { backgroundColor: colors.primaryDark },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { color: colors.white, fontSize: font.size.xs, fontWeight: font.weight.bold, letterSpacing: 0.3 },
});
