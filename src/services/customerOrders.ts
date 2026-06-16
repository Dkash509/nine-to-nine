import { requireSupabase } from './supabase';
import { createOrder, getOrder, listOrderItems } from './orders';
import { shortId } from '../utils/id';
import type { Order, CartItem, PaymentMethod } from '../store/types';
import type { OrderRow, OrderItemRow, OrderInsert } from '../types/database';

// Maps a Supabase order row (+ its items) into the local Order shape the
// customer screens already render, so tracking and history work unchanged.
export function rowToOrder(row: OrderRow, items: OrderItemRow[]): Order {
  return {
    id: row.id,
    shortCode: row.short_code,
    createdAt: new Date(row.created_at).getTime(),
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    items: items.map((i) => ({
      itemId: i.menu_item_id ?? i.id,
      name: i.item_name,
      price: Number(i.price),
      qty: i.quantity,
      image: '',
    })),
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    payment: row.payment_method,
    address: {
      label: 'Delivery',
      fullAddress: row.delivery_address,
      notes: row.notes ?? undefined,
      lat: row.delivery_lat ?? undefined,
      lng: row.delivery_lng ?? undefined,
    },
    status: row.status,
    prepMinutes: 12,
    rider: row.rider_name
      ? { name: row.rider_name, phone: row.rider_phone ?? undefined }
      : undefined,
    statusHistory: [{ status: row.status, at: new Date(row.created_at).getTime() }],
    loyaltyEarned: Math.floor(Number(row.total) / 10),
  };
}

export async function createCustomerOrder(params: {
  userId: string | null;
  name: string;
  phone: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  discount: number;
  payment: PaymentMethod;
  address: string;
  notes?: string;
  lat?: number;
  lng?: number;
}): Promise<string | null> {
  const order: OrderInsert = {
    short_code: shortId('99'),
    customer_id: params.userId,
    customer_name: params.name,
    customer_phone: params.phone,
    subtotal: params.subtotal,
    delivery_fee: params.deliveryFee,
    total: params.total,
    discount: params.discount,
    payment_method: params.payment,
    delivery_address: params.address,
    delivery_lat: params.lat ?? null,
    delivery_lng: params.lng ?? null,
    notes: params.notes ?? null,
  };
  const created = await createOrder(
    order,
    params.items.map((i) => ({
      menu_item_id: null,
      item_name: i.name,
      quantity: i.qty,
      price: i.price,
    }))
  );
  return created?.id ?? null;
}

export async function getCustomerOrderFull(id: string): Promise<Order | null> {
  const [row, items] = await Promise.all([getOrder(id), listOrderItems(id)]);
  if (!row) return null;
  return rowToOrder(row, items);
}

export async function listMyOrdersFull(userId: string): Promise<Order[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('orders')
    .select('*, order_items(*)')
    .eq('customer_id', userId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return (data as (OrderRow & { order_items: OrderItemRow[] })[]).map((r) =>
    rowToOrder(r, r.order_items ?? [])
  );
}
