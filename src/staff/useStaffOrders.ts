import { useState, useEffect, useCallback } from 'react';
import { listOrders } from '../services/orders';
import { useRealtimeTable } from '../hooks/useRealtime';
import { useNetwork, isOnlineNow } from '../offline/network';
import { setCachedOrders, getCachedOrders } from '../offline/staffCache';
import type { OrderRow } from '../types/database';

// Live, offline-tolerant list of all orders. Online: fetch fresh and cache it.
// Offline: serve the last cached snapshot so the kitchen keeps working. Refetches
// on realtime changes and whenever connectivity returns.
export function useStaffOrders() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const isOnline = useNetwork((s) => s.isOnline);

  const reload = useCallback(async () => {
    if (isOnlineNow()) {
      const fresh = await listOrders();
      setOrders(fresh);
      await setCachedOrders(fresh);
    } else {
      const cached = await getCachedOrders();
      if (cached) setOrders(cached);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Reload when connectivity changes (e.g. cache -> fresh on reconnect).
  useEffect(() => {
    void reload();
  }, [isOnline, reload]);

  useRealtimeTable<Record<string, unknown>>({
    table: 'orders',
    event: '*',
    onChange: () => {
      void reload();
    },
  });

  return { orders, loading, reload };
}
