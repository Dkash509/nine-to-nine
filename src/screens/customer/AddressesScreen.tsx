import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, StatusBar, Pressable } from 'react-native';
import { colors, font, radius, spacing } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { Empty } from '../../components/Empty';
import { Pill } from '../../components/Pill';
import { PinIcon, PlusIcon, HomeIcon, BriefcaseIcon } from '../../components/Icon';
import { usePreferences, type AddressCategory } from '../../store/preferences';

export function AddressesScreen({
  onBack,
  onAddOnMap,
  onEdit,
}: {
  onBack: () => void;
  onAddOnMap: () => void;
  onEdit: (id: string) => void;
}) {
  const addresses = usePreferences((s) => s.addresses);
  const defaultAddressId = usePreferences((s) => s.defaultAddressId);
  const removeAddress = usePreferences((s) => s.removeAddress);
  const setDefaultAddress = usePreferences((s) => s.setDefaultAddress);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title="Saved locations" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        {addresses.length === 0 ? (
          <Empty
            icon={<PinIcon size={32} color={colors.primary} />}
            title="No saved locations"
            subtitle="Pin a delivery location on the map to reuse it at checkout."
          />
        ) : (
          <View style={{ gap: spacing.sm }}>
            {addresses.map((a) => {
              const isDefault = a.id === defaultAddressId;
              return (
                <View key={a.id} style={[styles.row, isDefault && styles.rowDefault]}>
                  <View style={styles.iconWrap}>{categoryIcon(a.category)}</View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.rowTop}>
                      <Text style={styles.rowLabel}>{a.label}</Text>
                      {isDefault && <Pill label="Default" tone="primary" />}
                    </View>
                    <Text style={styles.rowAddr} numberOfLines={2}>
                      {a.address}
                    </Text>
                    <View style={styles.rowActions}>
                      {!isDefault && (
                        <Pressable onPress={() => setDefaultAddress(a.id)} hitSlop={6}>
                          <Text style={styles.action}>Set default</Text>
                        </Pressable>
                      )}
                      <Pressable onPress={() => onEdit(a.id)} hitSlop={6}>
                        <Text style={styles.action}>Edit on map</Text>
                      </Pressable>
                      <Pressable onPress={() => removeAddress(a.id)} hitSlop={6}>
                        <Text style={styles.actionDanger}>Delete</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <Button
          label="Add a location on the map"
          full
          size="lg"
          iconLeft={<PlusIcon size={18} />}
          onPress={onAddOnMap}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function categoryIcon(category: AddressCategory): React.ReactNode {
  if (category === 'home') return <HomeIcon size={20} color={colors.primary} />;
  if (category === 'work') return <BriefcaseIcon size={20} color={colors.primary} />;
  return <PinIcon size={20} color={colors.primary} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  rowDefault: { borderColor: colors.primary },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowLabel: { fontSize: font.size.md, fontWeight: font.weight.bold, color: colors.text },
  rowAddr: { fontSize: font.size.sm, color: colors.textMuted, marginTop: 2 },
  rowActions: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm, flexWrap: 'wrap' },
  action: { fontSize: font.size.sm, color: colors.primary, fontWeight: font.weight.bold },
  actionDanger: { fontSize: font.size.sm, color: colors.danger, fontWeight: font.weight.bold },
});
