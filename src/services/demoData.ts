import { MENU } from '../data/menu';
import type {
  OrderRow,
  OrderItemRow,
  MenuItemRow,
  OrderStatus,
  PaymentMethod,
} from '../types/database';
import type { SoldItem } from './analytics';

// In-memory sample data for offline demo mode. Mutations persist for the session
// so status changes and availability toggles reflect on the next screen load.
// Remove this file (and the isDemo branches) to drop demo mode entirely.

const NOW = Date.now();
const iso = (minsAgo: number) => new Date(NOW - minsAgo * 60000).toISOString();
const DELIVERY = 25;
const DISABLED = new Set<string>(['drk-soda']);

let menu: MenuItemRow[] = MENU.map((m) => ({
  id: m.id,
  category_id: null,
  name: m.name,
  description: m.description,
  price: m.price,
  image_url: m.image,
  available: !DISABLED.has(m.id),
  created_at: iso(10000),
}));

type Seed = {
  code: string;
  name: string;
  phone: string;
  status: OrderStatus;
  items: [string, number][];
  minsAgo: number;
  pay: PaymentMethod;
};

const SEEDS: Seed[] = [
  { code: '99-AB12C', name: 'Mwila Banda', phone: '+260 977 111 222', status: 'placed', items: [['shw-classic', 2], ['drk-mango', 1]], minsAgo: 3, pay: 'airtel' },
  { code: '99-PN23X', name: 'Grace Lungu', phone: '+260 955 222 333', status: 'accepted', items: [['shw-mixed', 1], ['sid-hummus', 1]], minsAgo: 6, pay: 'cod' },
  { code: '99-DK45M', name: 'Chanda Phiri', phone: '+260 966 333 444', status: 'preparing', items: [['plt-mixed-grill', 1], ['sid-fries', 1]], minsAgo: 14, pay: 'mtn' },
  { code: '99-XK4PM', name: 'Bwalya Mumba', phone: '+260 955 555 666', status: 'ready', items: [['shw-beef', 1], ['shw-falafel', 1]], minsAgo: 22, pay: 'cod' },
  { code: '99-QR78T', name: 'Natasha Zulu', phone: '+260 977 777 888', status: 'out_for_delivery', items: [['cmb-duo', 1]], minsAgo: 31, pay: 'airtel' },
  { code: '99-LM90W', name: 'Joseph Tembo', phone: '+260 966 999 000', status: 'delivered', items: [['plt-chicken', 1], ['drk-mint', 2]], minsAgo: 120, pay: 'mtn' },
];

function build(seed: Seed): { order: OrderRow; items: OrderItemRow[] } {
  const lines = seed.items.map(([id, qty]) => {
    const mi = MENU.find((m) => m.id === id)!;
    return { id, name: mi.name, price: mi.price, qty };
  });
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const orderId = `demo-${seed.code}`;
  const onTheWay = seed.status === 'out_for_delivery';
  const order: OrderRow = {
    id: orderId,
    short_code: seed.code,
    customer_id: null,
    customer_name: seed.name,
    customer_phone: seed.phone,
    status: seed.status,
    subtotal,
    delivery_fee: DELIVERY,
    total: subtotal + DELIVERY,
    discount: 0,
    promo_code: null,
    payment_method: seed.pay,
    payment_status: seed.pay === 'cod' ? 'pending' : 'paid',
    delivery_address: 'Plot 123, Kabulonga, Lusaka',
    delivery_lat: null,
    delivery_lng: null,
    distance_km: null,
    notes: null,
    rider_id: null,
    rider_name: onTheWay ? 'Kelvin M.' : null,
    rider_phone: onTheWay ? '+260 977 010 010' : null,
    loyalty_awarded: seed.status === 'delivered',
    created_at: iso(seed.minsAgo),
  };
  const items: OrderItemRow[] = lines.map((l, idx) => ({
    id: `${orderId}-${idx}`,
    order_id: orderId,
    menu_item_id: l.id,
    item_name: l.name,
    quantity: l.qty,
    price: l.price,
  }));
  return { order, items };
}

const built = SEEDS.map(build);
let orders: OrderRow[] = built.map((b) => b.order);
const itemsByOrder: Record<string, OrderItemRow[]> = Object.fromEntries(
  built.map((b) => [b.order.id, b.items])
);

export function demoListOrders(): OrderRow[] {
  return [...orders].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function demoGetOrder(id: string): OrderRow | null {
  return orders.find((o) => o.id === id) ?? null;
}

export function demoListOrderItems(orderId: string): OrderItemRow[] {
  return itemsByOrder[orderId] ?? [];
}

export function demoUpdateOrderStatus(id: string, status: OrderStatus): void {
  orders = orders.map((o) => (o.id === id ? { ...o, status } : o));
}

export function demoAssignRider(
  id: string,
  rider: { rider_name: string; rider_phone?: string | null }
): void {
  orders = orders.map((o) =>
    o.id === id ? { ...o, rider_name: rider.rider_name, rider_phone: rider.rider_phone ?? null } : o
  );
}

export function demoListMenuItems(): MenuItemRow[] {
  return [...menu];
}

export function demoSetItemAvailability(id: string, available: boolean): void {
  menu = menu.map((m) => (m.id === id ? { ...m, available } : m));
}

export function demoMostSold(limit = 5): SoldItem[] {
  const agg: Record<string, { quantity: number; revenue: number }> = {};
  for (const list of Object.values(itemsByOrder)) {
    for (const it of list) {
      const a = agg[it.item_name] ?? { quantity: 0, revenue: 0 };
      a.quantity += it.quantity;
      a.revenue += it.price * it.quantity;
      agg[it.item_name] = a;
    }
  }
  return Object.entries(agg)
    .map(([item_name, v]) => ({ item_name, quantity: v.quantity, revenue: v.revenue }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, limit);
}
