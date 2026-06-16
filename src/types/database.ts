// Typed shapes for the Supabase tables. These mirror supabase/schema.sql.
// Kept hand-written (no `any`) so the service layer stays fully typed without
// pulling generated types into the repo.

export type Role = 'customer' | 'staff' | 'manager' | 'rider' | 'admin';

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'airtel' | 'mtn' | 'cod';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type UserRow = {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: Role;
  created_at: string;
};

export type MenuCategoryRow = {
  id: string;
  name: string;
  sort_order: number;
};

export type MenuItemRow = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  available: boolean;
  created_at: string;
};

export type OrderRow = {
  id: string;
  short_code: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  discount: number;
  promo_code: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  delivery_address: string;
  delivery_lat: number | null;
  delivery_lng: number | null;
  distance_km: number | null;
  notes: string | null;
  rider_id: string | null;
  rider_name: string | null;
  rider_phone: string | null;
  loyalty_awarded: boolean;
  created_at: string;
};

export type OrderInsert = {
  short_code: string;
  customer_id?: string | null;
  customer_name: string;
  customer_phone: string;
  status?: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  discount?: number;
  payment_method: PaymentMethod;
  payment_status?: PaymentStatus;
  delivery_address: string;
  delivery_lat?: number | null;
  delivery_lng?: number | null;
  distance_km?: number | null;
  notes?: string | null;
};

export type OrderItemRow = {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  quantity: number;
  price: number;
};

export type OrderItemInsert = {
  order_id: string;
  menu_item_id?: string | null;
  item_name: string;
  quantity: number;
  price: number;
};

export type LoyaltyTransactionRow = {
  id: string;
  customer_id: string;
  points: number;
  reason: string;
  created_at: string;
};

export type NotificationRow = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
};

export type PushTokenRow = {
  id: string;
  user_id: string;
  token: string;
  platform: 'ios' | 'android' | 'web';
  created_at: string;
};

export type DeliveryStatus =
  | 'assigned'
  | 'accepted'
  | 'collected'
  | 'out_for_delivery'
  | 'delivered'
  | 'failed'
  | 'cancelled';

export type DeliveryRow = {
  id: string;
  order_id: string;
  rider_id: string | null;
  status: DeliveryStatus;
  assigned_at: string | null;
  accepted_at: string | null;
  collected_at: string | null;
  out_at: string | null;
  delivered_at: string | null;
  created_at: string;
};

// A delivery joined with its order, as the rider app consumes it.
export type DeliveryWithOrder = DeliveryRow & { order: OrderRow };

export type PaymentRecordStatus =
  | 'pending'
  | 'submitted'
  | 'verified'
  | 'failed'
  | 'refunded';

export type PaymentRow = {
  id: string;
  order_id: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentRecordStatus;
  provider: string;
  provider_ref: string | null;
  reference: string | null;
  proof_url: string | null;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
};

export type RiderProfileRow = {
  user_id: string;
  vehicle_type: string;
  plate: string | null;
  is_online: boolean;
  current_lat: number | null;
  current_lng: number | null;
  location_updated_at: string | null;
  created_at: string;
};
