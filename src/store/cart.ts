import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';
import type { CartItem } from './types';
import { MENU } from '../data/menu';

type CartState = {
  items: CartItem[];
  add: (itemId: string, qty?: number) => void;
  addMany: (entries: { itemId: string; qty: number }[]) => void;
  remove: (itemId: string) => void;
  setQty: (itemId: string, qty: number) => void;
  clear: () => void;
  subtotal: () => number;
  count: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (itemId, qty = 1) => {
        const menuItem = MENU.find((m) => m.id === itemId);
        if (!menuItem) return;
        const existing = get().items.find((i) => i.itemId === itemId);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.itemId === itemId ? { ...i, qty: i.qty + qty } : i
            ),
          });
        } else {
          set({
            items: [
              ...get().items,
              {
                itemId,
                name: menuItem.name,
                price: menuItem.price,
                qty,
                image: menuItem.image,
              },
            ],
          });
        }
      },
      // Add several items at once (used by reorder). Skips items no longer on
      // the menu, and merges quantities for items already in the cart.
      addMany: (entries) => {
        for (const { itemId, qty } of entries) {
          get().add(itemId, qty);
        }
      },
      remove: (itemId) =>
        set({ items: get().items.filter((i) => i.itemId !== itemId) }),
      setQty: (itemId, qty) => {
        if (qty <= 0) {
          set({ items: get().items.filter((i) => i.itemId !== itemId) });
        } else {
          set({
            items: get().items.map((i) => (i.itemId === itemId ? { ...i, qty } : i)),
          });
        }
      },
      clear: () => set({ items: [] }),
      subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
      count: () => get().items.reduce((sum, i) => sum + i.qty, 0),
    }),
    {
      name: 'ntn.cart.v1',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
