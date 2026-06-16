import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MapView, { type Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { colors, font, radius, spacing, shadow } from '../../theme/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { PinIcon, TargetIcon, HomeIcon, BriefcaseIcon } from '../../components/Icon';
import { SHOP } from '../../data/shop';
import { usePreferences, type AddressCategory } from '../../store/preferences';

const DEFAULT_DELTA = { latitudeDelta: 0.012, longitudeDelta: 0.012 };

export function LocationPickerScreen({
  onBack,
  onSaved,
  editId,
}: {
  onBack: () => void;
  onSaved: () => void;
  editId?: string;
}) {
  const addresses = usePreferences((s) => s.addresses);
  const addAddress = usePreferences((s) => s.addAddress);
  const updateAddress = usePreferences((s) => s.updateAddress);
  const editing = editId ? addresses.find((a) => a.id === editId) : undefined;

  const mapRef = useRef<MapView>(null);
  const geocodeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initialRegion: Region = {
    latitude: editing?.lat ?? SHOP.coordinates.lat,
    longitude: editing?.lng ?? SHOP.coordinates.lng,
    ...DEFAULT_DELTA,
  };

  const [center, setCenter] = useState({ lat: initialRegion.latitude, lng: initialRegion.longitude });
  const [address, setAddress] = useState(editing?.address ?? '');
  const [resolving, setResolving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [category, setCategory] = useState<AddressCategory>(editing?.category ?? 'home');
  const [label, setLabel] = useState(editing?.label ?? 'Home');
  const [notes, setNotes] = useState(editing?.notes ?? '');

  const reverseGeocode = async (lat: number, lng: number) => {
    setResolving(true);
    try {
      const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      const r = results[0];
      if (r) {
        const parts = [r.name ?? r.street, r.district, r.city ?? r.subregion].filter(Boolean);
        setAddress(parts.join(', ') || 'Pinned location');
      } else {
        setAddress('Pinned location');
      }
    } catch {
      setAddress('Pinned location');
    } finally {
      setResolving(false);
    }
  };

  // Resolve the starting address once.
  useEffect(() => {
    if (!editing) void reverseGeocode(center.lat, center.lng);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onRegionChangeComplete = (region: Region) => {
    setCenter({ lat: region.latitude, lng: region.longitude });
    if (geocodeTimer.current) clearTimeout(geocodeTimer.current);
    geocodeTimer.current = setTimeout(() => {
      void reverseGeocode(region.latitude, region.longitude);
    }, 450);
  };

  const useMyLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location off', 'Allow location access to drop the pin where you are.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      mapRef.current?.animateToRegion(
        { latitude: pos.coords.latitude, longitude: pos.coords.longitude, ...DEFAULT_DELTA },
        500
      );
    } catch {
      Alert.alert('Could not locate', 'We could not get your current location. Move the pin manually.');
    } finally {
      setLocating(false);
    }
  };

  const pickCategory = (c: AddressCategory) => {
    setCategory(c);
    if (c === 'home') setLabel('Home');
    else if (c === 'work') setLabel('Work');
    else if (label === 'Home' || label === 'Work') setLabel('');
  };

  const save = () => {
    if (!address.trim()) {
      Alert.alert('No address', 'Move the map to set the delivery point first.');
      return;
    }
    const finalLabel = label.trim() || (category === 'other' ? 'Other' : category);
    const payload = {
      category,
      label: finalLabel,
      address: address.trim(),
      lat: center.lat,
      lng: center.lng,
      notes: notes.trim() || undefined,
    };
    if (editId) updateAddress(editId, payload);
    else addAddress(payload);
    onSaved();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <Header title={editId ? 'Edit location' : 'Pin your location'} onBack={onBack} />
      <View style={styles.mapWrap}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={initialRegion}
          onRegionChangeComplete={onRegionChangeComplete}
          showsUserLocation
          showsMyLocationButton={false}
        />
        {/* Fixed centre pin: the map moves under it. */}
        <View pointerEvents="none" style={styles.centerPin}>
          <PinIcon size={40} color={colors.primary} />
        </View>
        <Pressable style={styles.myLocation} onPress={useMyLocation} hitSlop={6}>
          {locating ? <ActivityIndicator color={colors.primary} /> : <TargetIcon size={22} />}
        </Pressable>
      </View>

      <View style={styles.sheet}>
        <View style={styles.addrRow}>
          <PinIcon size={18} color={colors.primary} />
          <Text style={styles.addrText} numberOfLines={2}>
            {resolving ? 'Finding address...' : address || 'Move the map to set a point'}
          </Text>
        </View>

        <View style={styles.catRow}>
          <CategoryChip
            label="Home"
            active={category === 'home'}
            onPress={() => pickCategory('home')}
            icon={<HomeIcon size={16} color={category === 'home' ? colors.white : colors.primary} />}
          />
          <CategoryChip
            label="Work"
            active={category === 'work'}
            onPress={() => pickCategory('work')}
            icon={<BriefcaseIcon size={16} color={category === 'work' ? colors.white : colors.primary} />}
          />
          <CategoryChip
            label="Other"
            active={category === 'other'}
            onPress={() => pickCategory('other')}
            icon={<PinIcon size={16} color={category === 'other' ? colors.white : colors.primary} />}
          />
        </View>

        {category === 'other' && (
          <TextInput
            value={label}
            onChangeText={setLabel}
            placeholder="Label (e.g. Mum's place)"
            placeholderTextColor={colors.textSubtle}
            style={styles.input}
          />
        )}
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Notes for the rider (gate, colour, floor)"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
        />

        <Button label="Save location" full size="lg" onPress={save} />
      </View>
    </SafeAreaView>
  );
}

function CategoryChip({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  icon: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
    >
      {icon}
      <Text style={[styles.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  mapWrap: { flex: 1, overflow: 'hidden' },
  centerPin: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    // raise so the pin tip sits on the map centre
    marginBottom: 40,
  },
  myLocation: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.raised,
  },
  addrRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  addrText: { flex: 1, fontSize: font.size.md, color: colors.text, fontWeight: font.weight.semibold },
  catRow: { flexDirection: 'row', gap: spacing.sm },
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
  chipText: { fontSize: font.size.sm, fontWeight: font.weight.bold, color: colors.text },
  input: {
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 48,
    fontSize: font.size.md,
    color: colors.text,
  },
});
