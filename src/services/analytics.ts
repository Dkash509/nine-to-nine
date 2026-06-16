import { requireSupabase } from './supabase';
import { isDemo } from '../config/env';

// Business analytics for the staff dashboard. Most-sold reads the
// v_most_ordered_items view from migration 0002; today's figures are derived
// live from the orders list in the dashboard, so this stays minimal.

export type SoldItem = {
  item_name: string;
  quantity: number;
  revenue: number;
};

export async function getMostSold(limit = 5): Promise<SoldItem[]> {
  if (isDemo) {
    const { demoMostSold } = await import('./demoData');
    return demoMostSold(limit);
  }
  const sb = requireSupabase();
  const { data, error } = await sb.from('v_most_ordered_items').select('*').limit(limit);
  if (error || !data) return [];
  return (data as { item_name: string; quantity: number; revenue: number }[]).map((r) => ({
    item_name: r.item_name,
    quantity: Number(r.quantity),
    revenue: Number(r.revenue),
  }));
}
