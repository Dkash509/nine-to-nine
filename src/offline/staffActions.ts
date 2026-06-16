import { isOnlineNow } from './network';
import { useOutbox } from './outbox';
import { updateOrderStatus } from '../services/orders';
import { setItemAvailability } from '../services/menu';
import { patchCachedOrderStatus, patchCachedItemAvailability } from './staffCache';
import type { OrderStatus } from '../types/database';

// Offline-aware staff writes: apply to the local cache immediately (so the UI
// reflects the change offline), then either send now or queue for later.

export async function changeOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  await patchCachedOrderStatus(orderId, status);
  if (isOnlineNow()) {
    try {
      await updateOrderStatus(orderId, status);
      return;
    } catch {
      // fall through to queue
    }
  }
  useOutbox.getState().enqueue({ kind: 'update_order_status', orderId, status });
}

export async function toggleItemAvailability(itemId: string, available: boolean): Promise<void> {
  await patchCachedItemAvailability(itemId, available);
  if (isOnlineNow()) {
    try {
      await setItemAvailability(itemId, available);
      return;
    } catch {
      // fall through to queue
    }
  }
  useOutbox.getState().enqueue({ kind: 'set_item_availability', itemId, available });
}
