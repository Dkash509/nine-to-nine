import type { DeliveryWithOrder, DeliveryStatus, OrderRow, PaymentMethod } from '../types/database';

// In-memory sample deliveries for the rider demo. Mutations persist for the
// session so the workflow advances as the rider taps through.

const NOW = Date.now();
const iso = (minsAgo: number) => new Date(NOW - minsAgo * 60000).toISOString();

type Seed = {
  id: string;
  code: string;
  name: string;
  phone: string;
  total: number;
  pay: PaymentMethod;
  address: string;
  lat: number;
  lng: number;
  status: DeliveryStatus;
  minsAgo: number;
};

const SEEDS: Seed[] = [
  { id: 'd1', code: '99-AB12C', name: 'Mwila Banda', phone: '+260 977 111 222', total: 155, pay: 'cod', address: 'Plot 45, Kabulonga, Lusaka', lat: -15.404, lng: 28.33, status: 'assigned', minsAgo: 4 },
  { id: 'd2', code: '99-DK45M', name: 'Chanda Phiri', phone: '+260 966 333 444', total: 230, pay: 'airtel', address: '12 Leopards Hill Rd, Lusaka', lat: -15.42, lng: 28.345, status: 'accepted', minsAgo: 12 },
  { id: 'd3', code: '99-QR78T', name: 'Natasha Zulu', phone: '+260 977 777 888', total: 195, pay: 'mtn', address: 'Roma Park, Lusaka', lat: -15.37, lng: 28.30, status: 'out_for_delivery', minsAgo: 25 },
  { id: 'd4', code: '99-LM90W', name: 'Joseph Tembo', phone: '+260 966 999 000', total: 175, pay: 'mtn', address: 'Woodlands, Lusaka', lat: -15.43, lng: 28.31, status: 'delivered', minsAgo: 140 },
];

function mkOrder(s: Seed): OrderRow {
  return {
    id: `order-${s.id}`,
    short_code: s.code,
    customer_id: null,
    customer_name: s.name,
    customer_phone: s.phone,
    status: s.status === 'delivered' ? 'delivered' : s.status === 'out_for_delivery' ? 'out_for_delivery' : 'ready',
    subtotal: s.total - 25,
    delivery_fee: 25,
    total: s.total,
    discount: 0,
    promo_code: null,
    payment_method: s.pay,
    payment_status: s.pay === 'cod' ? 'pending' : 'paid',
    delivery_address: s.address,
    delivery_lat: s.lat,
    delivery_lng: s.lng,
    distance_km: null,
    notes: null,
    rider_id: 'demo-rider',
    rider_name: 'Kelvin M.',
    rider_phone: '+260 977 010 010',
    loyalty_awarded: s.status === 'delivered',
    created_at: iso(s.minsAgo + 10),
  };
}

let deliveries: DeliveryWithOrder[] = SEEDS.map((s) => ({
  id: s.id,
  order_id: `order-${s.id}`,
  rider_id: 'demo-rider',
  status: s.status,
  assigned_at: iso(s.minsAgo),
  accepted_at: s.status === 'assigned' ? null : iso(s.minsAgo - 1),
  collected_at: s.status === 'collected' || s.status === 'out_for_delivery' || s.status === 'delivered' ? iso(s.minsAgo - 3) : null,
  out_at: s.status === 'out_for_delivery' || s.status === 'delivered' ? iso(s.minsAgo - 5) : null,
  delivered_at: s.status === 'delivered' ? iso(s.minsAgo - 30) : null,
  created_at: iso(s.minsAgo),
  order: mkOrder(s),
}));

export function demoListRiderDeliveries(): DeliveryWithOrder[] {
  return [...deliveries].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function demoUpdateDeliveryStatus(id: string, status: DeliveryStatus): void {
  deliveries = deliveries.map((d) => (d.id === id ? { ...d, status } : d));
}
