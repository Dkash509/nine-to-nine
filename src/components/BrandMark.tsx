import React from 'react';
import { Image, StyleSheet } from 'react-native';

export function BrandMark({ size = 96 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/logo.png')}
      style={[styles.logo, { width: size, height: size, borderRadius: size / 2 }]}
      resizeMode="contain"
      accessibilityLabel="9TO9 Shawarma logo"
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    backgroundColor: 'transparent',
  },
});