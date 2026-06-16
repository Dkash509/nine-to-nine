import { useState, useEffect, useCallback } from 'react';
import { listRiderDeliveries } from '../services/deliveries';
import { useRealtimeTable } from '../hooks/useRealtime';
import { useAuth } from '../store/auth';
import type { DeliveryWithOrder } from '../types/database';

// Live list of this rider's deliveries. Refetches on any change to their rows.
export function useRiderDeliveries() {
  const riderId = useAuth((s) => s.userId);
  const [deliveries, setDeliveries] = useState<DeliveryWithOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!riderId) {
      setLoading(false);
      return;
    }
    setDeliveries(await listRiderDeliveries(riderId));
    setLoading(false);
  }, [riderId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useRealtimeTable<Record<string, unknown>>({
    table: 'deliveries',
    event: '*',
    filter: riderId ? `rider_id=eq.${riderId}` : undefined,
    onChange: () => {
      void reload();
    },
  });

  return { deliveries, loading, reload };
}
