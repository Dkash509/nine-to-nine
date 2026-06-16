import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { colors } from '../theme/theme';
import type { PaymentMethod } from '../store/types';

// Payment method logos, shown inside a rounded bordered circle. Drop the real
// brand images over assets/pay-airtel.png, pay-mtn.png, pay-cod.png and they
// appear automatically (placeholders are transparent until then).
const SOURCES: Record<PaymentMethod, number> = {
  airtel: require('../../assets/pay-airtel.png'),
  mtn: require('../../assets/pay-mtn.png'),
  cod: require('../../assets/pay-cod.png'),
};

export function PaymentLogo({
  method,
  size = 44,
  active,
}: {
  method: PaymentMethod;
  size?: number;
  active?: boolean;
}) {
  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: active ? colors.primary : colors.border,
          borderWidth: active ? 2 : 1,
        },
      ]}
    >
      <Image
        source={SOURCES[method]}
        style={{ width: size * 0.68, height: size * 0.68 }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
