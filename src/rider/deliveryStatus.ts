import type { DeliveryStatus } from '../types/database';

export type Tone = 'primary' | 'success' | 'warning' | 'neutral' | 'danger';

export const DELIVERY_LABEL: Record<DeliveryStatus, string> = {
  assigned: 'Assigned',
  accepted: 'Accepted',
  collected: 'Collected',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export function nextDelivery(status: DeliveryStatus): DeliveryStatus | null {
  switch (status) {
    case 'assigned':
      return 'accepted';
    case 'accepted':
      return 'collected';
    case 'collected':
      return 'out_for_delivery';
    case 'out_for_delivery':
      return 'delivered';
    default:
      return null;
  }
}

export function deliveryCta(status: DeliveryStatus): string {
  return {
    assigned: 'Accept delivery',
    accepted: 'Mark collected',
    collected: 'Start delivery',
    out_for_delivery: 'Mark delivered',
    delivered: '',
    failed: '',
    cancelled: '',
  }[status];
}

export function deliveryTone(status: DeliveryStatus): Tone {
  if (status === 'assigned') return 'warning';
  if (status === 'delivered') return 'success';
  if (status === 'failed' || status === 'cancelled') return 'danger';
  if (status === 'out_for_delivery') return 'primary';
  return 'neutral';
}

// A delivery the rider is actively working (so GPS tracking should run).
export const isActiveDelivery = (status: DeliveryStatus): boolean =>
  status === 'accepted' || status === 'collected' || status === 'out_for_delivery';

export const isFinishedDelivery = (status: DeliveryStatus): boolean =>
  status === 'delivered' || status === 'failed' || status === 'cancelled';
