export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'airtel' | 'mtn' | 'cod';

export type CartItem = {
  itemId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
};

export type DeliveryAddress = {
  label: string; // e.g. "Home", "Office"
  fullAddress: string;
  notes?: string;
  lat?: number;
  lng?: number;
};

export type RiderInfo = {
  name?: string;
  phone?: string;
  vehicle?: string;
  plate?: string;
  etaMinutes?: number;
};

export type Order = {
  id: string;
  shortCode: string;
  createdAt: number;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment: PaymentMethod;
  address: DeliveryAddress;
  status: OrderStatus;
  prepMinutes: number;
  rider?: RiderInfo;
  statusHistory: { status: OrderStatus; at: number }[];
  loyaltyEarned: number;
};
