import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';

export type Role = 'customer' | 'seller';

type SessionState = {
  // The app always opens as 'customer'. The kitchen ('seller') is only reachable
  // through the PIN gate, which calls enterKitchen() on success.
  role: Role;
  customerName: string;
  customerPhone: string;
  savedAddress: string;
  enterKitchen: () => void;
  exitKitchen: () => void;
  setCustomer: (name: string, phone: string) => void;
  setAddress: (a: string) => void;
};

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      role: 'customer',
      customerName: '',
      customerPhone: '',
      savedAddress: '',
      enterKitchen: () => set({ role: 'seller' }),
      exitKitchen: () => set({ role: 'customer' }),
      setCustomer: (customerName, customerPhone) => set({ customerName, customerPhone }),
      setAddress: (savedAddress) => set({ savedAddress }),
    }),
    {
      // v2: role is no longer nullable and the free toggle is gone.
      name: 'ntn.session.v2',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);

type StockState = {
  outOfStock: Record<string, boolean>;
  toggle: (id: string) => void;
  isOut: (id: string) => boolean;
};

export const useStock = create<StockState>()(
  persist(
    (set, get) => ({
      outOfStock: {},
      toggle: (id) =>
        set({ outOfStock: { ...get().outOfStock, [id]: !get().outOfStock[id] } }),
      isOut: (id) => !!get().outOfStock[id],
    }),
    {
      name: 'ntn.stock.v1',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
