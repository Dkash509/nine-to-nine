import { requireSupabase } from './supabase';
import { isDemo } from '../config/env';
import { demoListMenuItems, demoSetItemAvailability } from './demoData';
import type { MenuCategoryRow, MenuItemRow } from '../types/database';

// Cutover-ready menu data access. Phase 2 points the local menu/stock stores at
// these functions plus a realtime subscription on menu_items.

export async function listCategories(): Promise<MenuCategoryRow[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('menu_categories')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error || !data) return [];
  return data as MenuCategoryRow[];
}

export async function listMenuItems(): Promise<MenuItemRow[]> {
  if (isDemo) return demoListMenuItems();
  const sb = requireSupabase();
  const { data, error } = await sb.from('menu_items').select('*').order('created_at');
  if (error || !data) return [];
  return data as MenuItemRow[];
}

export async function setItemAvailability(id: string, available: boolean): Promise<void> {
  if (isDemo) {
    demoSetItemAvailability(id, available);
    return;
  }
  const sb = requireSupabase();
  await sb.from('menu_items').update({ available }).eq('id', id);
}
