import { requireSupabase } from './supabase';
import { isDemo } from '../config/env';
import { demoListRiderDeliveries, demoUpdateDeliveryStatus } from './demoDeliveries';
import type { DeliveryWithOrder, DeliveryStatus } from '../types/database';

export async function listRiderDeliveries(riderId: string): Promise<DeliveryWithOrder[]> {
  if (isDemo) return demoListRiderDeliveries();
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('deliveries')
    .select('*, order:orders(*)')
    .eq('rider_id', riderId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as unknown as DeliveryWithOrder[];
}

export async function updateDeliveryStatus(id: string, status: DeliveryStatus): Promise<void> {
  if (isDemo) {
    demoUpdateDeliveryStatus(id, status);
    return;
  }
  const sb = requireSupabase();
  await sb.from('deliveries').update({ status }).eq('id', id);
}
