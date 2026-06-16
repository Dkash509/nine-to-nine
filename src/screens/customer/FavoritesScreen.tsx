import React from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import { colors, spacing } from '../../theme/theme';
import { Header } from '../../components/Header';
import { MenuCard } from '../../components/MenuCard';
import { Empty } from '../../components/Empty';
import { HeartIcon } from '../../components/Icon';
import { MENU } from '../../data/menu';
import { useFavorites } from '../../store/favorites';
import { useStock } from '../../store/session';
import { useCart } from '../../store/cart';

export function FavoritesScreen({
  onBack,
  onOpenItem,
}: {
  onBack: () => void;
  onOpenItem: (id: string) => void;
}) {
  const ids = useFavorites((s) => s.ids);
  const toggle = useFavorites((s) => s.toggle);
  const outOfStock = useStock((s) => s.outOfStock);
  const add = useCart((s) => s.add);

  const items = MENU.filter((m) => ids.includes(m.id));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Favorites" subtitle={`${items.length} saved`} onBack={onBack} />
      {items.length === 0 ? (
        <Empty
          icon={<HeartIcon size={32} color={colors.primary} />}
          title="No favorites yet"
          subtitle="Tap the heart on any item to save it here for quick reordering."
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          {items.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              outOfStock={!!outOfStock[item.id]}
              isFavorite
              onToggleFavorite={() => toggle(item.id)}
              onPress={() => onOpenItem(item.id)}
              onAdd={() => add(item.id, 1)}
            />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
});
