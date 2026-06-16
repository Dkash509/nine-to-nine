import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';
import { uuid } from '../utils/id';

// User preferences live on the device. AsyncStorage is the right tool here:
// small, infrequent writes, already a dependency, and it works in Expo Go.
// (MMKV would be faster but needs a native module and breaks Expo Go.)

export type AddressCategory = 'home' | 'work' | 'other';

export type SavedAddress = {
  id: string;
  category: AddressCategory;
  label: string;
  address: string; // formatted / typed address text
  lat: number;
  lng: number;
  notes?: string;
};

export type NotificationPrefs = {
  orderUpdates: boolean;
  promotions: boolean;
  loyalty: boolean;
};

type PreferencesState = {
  addresses: SavedAddress[];
  defaultAddressId: string | null;
  notifications: NotificationPrefs;
  addAddress: (address: Omit<SavedAddress, 'id'>) => void;
  updateAddress: (id: string, patch: Partial<Omit<SavedAddress, 'id'>>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  setNotificationPref: (key: keyof NotificationPrefs, value: boolean) => void;
};

export const usePreferences = create<PreferencesState>()(
  persist(
    (set, get) => ({
      addresses: [],
      defaultAddressId: null,
      notifications: { orderUpdates: true, promotions: true, loyalty: true },
      addAddress: (address) => {
        const created: SavedAddress = { ...address, id: uuid() };
        const isFirst = get().addresses.length === 0;
        set({
          addresses: [...get().addresses, created],
          defaultAddressId: isFirst ? created.id : get().defaultAddressId,
        });
      },
      updateAddress: (id, patch) =>
        set({
          addresses: get().addresses.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        }),
      removeAddress: (id) => {
        const remaining = get().addresses.filter((a) => a.id !== id);
        const wasDefault = get().defaultAddressId === id;
        set({
          addresses: remaining,
          defaultAddressId: wasDefault ? remaining[0]?.id ?? null : get().defaultAddressId,
        });
      },
      setDefaultAddress: (id) => set({ defaultAddressId: id }),
      setNotificationPref: (key, value) =>
        set({ notifications: { ...get().notifications, [key]: value } }),
    }),
    {
      // v3: addresses now carry category and map coordinates.
      name: 'ntn.preferences.v3',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
