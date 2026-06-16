import { cacheSet, cacheGet } from './cache';
import type { OrderRow, MenuItemRow, OrderStatus } from '../types/database';

// Cached snapshots so the staff app can keep working through a network drop.
const ORDERS_KEY = 'staff.orders';
const MENU_KEY = 'staff.menu';

export async function setCachedOrders(orders: OrderRow[]): Promise<void> {
  await cacheSet(ORDERS_KEY, orders);
}

export async function getCachedOrders(): Promise<OrderRow[] | null> {
  return (await cacheGet<OrderRow[]>(ORDERS_KEY))?.value ?? null;
}

// Optimistic local edit so a queued status change is visible immediately offline.
export async function patchCachedOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const orders = await getCachedOrders();
  if (!orders) return;
  await setCachedOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
}

export async function setCachedMenu(items: MenuItemRow[]): Promise<void> {
  await cacheSet(MENU_KEY, items);
}

export async function getCachedMenu(): Promise<MenuItemRow[] | null> {
  return (await cacheGet<MenuItemRow[]>(MENU_KEY))?.value ?? null;
}

export async function patchCachedItemAvailability(id: string, available: boolean): Promise<void> {
  const items = await getCachedMenu();
  if (!items) return;
  await setCachedMenu(items.map((m) => (m.id === id ? { ...m, available } : m)));
}
