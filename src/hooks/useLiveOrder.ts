import { useState, useEffect, useCallback } from 'react';
import { isSupabaseConfigured } from '../config/env';
import { useOrders } from '../store/orders';
import { getCustomerOrderFull } from '../services/customerOrders';
import { useRealtimeTable } from './useRealtime';
import type { Order } from '../store/types';

// One order for the tracking screen. Live from Supabase (with realtime) when
// configured, otherwise from the local store.
export function useLiveOrder(orderId: string): Order | undefined {
  const localOrder = useOrders((s) => s.orders.find((o) => o.id === orderId));
  const [remote, setRemote] = useState<Order | undefined>(undefined);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const order = await getCustomerOrderFull(orderId);
    setRemote(order ?? undefined);
  }, [orderId]);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimeTable<Record<string, unknown>>({
    table: 'orders',
    event: '*',
    filter: `id=eq.${orderId}`,
    enabled: isSupabaseConfigured,
    onChange: () => {
      void load();
    },
  });

  return isSupabaseConfigured ? remote : localOrder;
}
