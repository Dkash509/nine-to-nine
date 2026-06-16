import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';
import type { Order, OrderStatus, RiderInfo } from './types';
import { shortId, uuid } from '../utils/id';

type OrdersState = {
  orders: Order[];
  place: (o: Omit<Order, 'id' | 'shortCode' | 'createdAt' | 'status' | 'statusHistory'>) => Order;
  setStatus: (id: string, status: OrderStatus) => void;
  attachRider: (id: string, rider: RiderInfo) => void;
  remove: (id: string) => void;
  byCustomer: (phone: string) => Order[];
  // 1 loyalty point per K10 spent, rounded down.
  loyaltyFor: (phone: string) => number;
};

export const useOrders = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      place: (o) => {
        const order: Order = {
          ...o,
          id: uuid(),
          shortCode: shortId('99'),
          createdAt: Date.now(),
          status: 'placed',
          statusHistory: [{ status: 'placed', at: Date.now() }],
        };
        set({ orders: [order, ...get().orders] });
        return order;
      },
      setStatus: (id, status) =>
        set({
          orders: get().orders.map((o) =>
            o.id === id
              ? {
                  ...o,
                  status,
                  statusHistory: [...o.statusHistory, { status, at: Date.now() }],
                }
              : o
          ),
        }),
      attachRider: (id, rider) =>
        set({
          orders: get().orders.map((o) => (o.id === id ? { ...o, rider } : o)),
        }),
      remove: (id) => set({ orders: get().orders.filter((o) => o.id !== id) }),
      byCustomer: (phone) => get().orders.filter((o) => o.customerPhone === phone),
      loyaltyFor: (phone) =>
        get()
          .orders.filter((o) => o.customerPhone === phone && o.status !== 'cancelled')
          .reduce((sum, o) => sum + o.loyaltyEarned, 0),
    }),
    {
      // v2: status model changed when we dropped the Yango integration.
      name: 'ntn.orders.v2',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
