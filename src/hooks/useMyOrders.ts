import { useState, useEffect, useCallback } from 'react';
import { isSupabaseConfigured } from '../config/env';
import { useOrders } from '../store/orders';
import { useSession } from '../store/session';
import { useAuth } from '../store/auth';
import { listMyOrdersFull } from '../services/customerOrders';
import { useRealtimeTable } from './useRealtime';
import type { Order } from '../store/types';

// The signed-in customer's orders. Live from Supabase (with realtime) when
// configured, otherwise the local store filtered by phone.
export function useMyOrders(): Order[] {
  const phone = useSession((s) => s.customerPhone);
  const userId = useAuth((s) => s.userId);
  const localAll = useOrders((s) => s.orders);
  const [remote, setRemote] = useState<Order[]>([]);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured || !userId) return;
    setRemote(await listMyOrdersFull(userId));
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimeTable<Record<string, unknown>>({
    table: 'orders',
    event: '*',
    filter: userId ? `customer_id=eq.${userId}` : undefined,
    enabled: isSupabaseConfigured && !!userId,
    onChange: () => {
      void load();
    },
  });

  if (isSupabaseConfigured) return remote;
  return localAll.filter((o) => !phone || o.customerPhone === phone);
}
