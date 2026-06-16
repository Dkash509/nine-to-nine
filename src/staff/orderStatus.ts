import type { OrderStatus } from '../types/database';

export type Tone = 'primary' | 'success' | 'warning' | 'neutral' | 'danger';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: 'New',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready: 'Ready',
  out_for_delivery: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

// The kitchen pipeline. Each call to advance moves an order one step forward.
export function nextStatus(status: OrderStatus): OrderStatus | null {
  switch (status) {
    case 'placed':
      return 'accepted';
    case 'accepted':
      return 'preparing';
    case 'preparing':
      return 'ready';
    case 'ready':
      return 'out_for_delivery';
    case 'out_for_delivery':
      return 'delivered';
    default:
      return null;
  }
}

export function ctaLabel(status: OrderStatus): string {
  return {
    placed: 'Accept order',
    accepted: 'Start preparing',
    preparing: 'Mark ready',
    ready: 'Send for delivery',
    out_for_delivery: 'Mark delivered',
    delivered: '',
    cancelled: '',
  }[status];
}

export function statusTone(status: OrderStatus): Tone {
  if (status === 'placed') return 'warning';
  if (status === 'delivered') return 'success';
  if (status === 'cancelled') return 'danger';
  if (status === 'out_for_delivery' || status === 'ready') return 'primary';
  return 'neutral';
}

export function isToday(iso: string): boolean {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}
