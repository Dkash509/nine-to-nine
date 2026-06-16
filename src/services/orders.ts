import { requireSupabase } from './supabase';
import { isDemo } from '../config/env';
import {
  demoListOrders,
  demoGetOrder,
  demoListOrderItems,
  demoUpdateOrderStatus,
  demoAssignRider,
} from './demoData';
import type {
  OrderRow,
  OrderItemRow,
  OrderInsert,
  OrderItemInsert,
  OrderStatus,
} from '../types/database';

// Cutover-ready order data access. Screens still use the local useOrders store;
// Phase 2 points that store at these functions plus a realtime subscription.

export async function listOrders(): Promise<OrderRow[]> {
  if (isDemo) return demoListOrders();
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as OrderRow[];
}

export async function listCustomerOrders(customerId: string): Promise<OrderRow[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('orders')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as OrderRow[];
}

export async function createOrder(
  order: OrderInsert,
  items: Omit<OrderItemInsert, 'order_id'>[]
): Promise<OrderRow | null> {
  const sb = requireSupabase();
  const { data, error } = await sb.from('orders').insert(order).select().maybeSingle();
  if (error || !data) return null;
  const created = data as OrderRow;
  const rows: OrderItemInsert[] = items.map((i) => ({ ...i, order_id: created.id }));
  await sb.from('order_items').insert(rows);
  return created;
}

export async function getOrder(id: string): Promise<OrderRow | null> {
  if (isDemo) return demoGetOrder(id);
  const sb = requireSupabase();
  const { data, error } = await sb.from('orders').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  return data as OrderRow;
}

export async function listOrderItems(orderId: string): Promise<OrderItemRow[]> {
  if (isDemo) return demoListOrderItems(orderId);
  const sb = requireSupabase();
  const { data, error } = await sb.from('order_items').select('*').eq('order_id', orderId);
  if (error || !data) return [];
  return data as OrderItemRow[];
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  if (isDemo) {
    demoUpdateOrderStatus(id, status);
    return;
  }
  const sb = requireSupabase();
  await sb.from('orders').update({ status }).eq('id', id);
}

export async function assignRider(
  id: string,
  rider: { rider_id?: string | null; rider_name: string; rider_phone?: string | null }
): Promise<void> {
  if (isDemo) {
    demoAssignRider(id, rider);
    return;
  }
  const sb = requireSupabase();
  await sb.from('orders').update(rider).eq('id', id);
}
