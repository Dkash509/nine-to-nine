import { useEffect } from 'react';
import { useNetwork } from './network';
import { useOutbox, type OutboxOp } from './outbox';
import { updateOrderStatus } from '../services/orders';
import { setItemAvailability } from '../services/menu';

const MAX_ATTEMPTS = 8;
const RETRY_MS = 15000;

// Executes one queued op against the real services. Throwing keeps it in the
// queue for the next attempt; returning cleanly lets the engine drop it.
async function runOp(op: OutboxOp): Promise<void> {
  switch (op.kind) {
    case 'update_order_status':
      await updateOrderStatus(op.orderId, op.status);
      return;
    case 'set_item_availability':
      await setItemAvailability(op.itemId, op.available);
      return;
  }
}

let flushing = false;

// FIFO flush. Stops at the first failure so order is preserved; the failed op is
// retried on the next connectivity change or the retry interval. Ops that exceed
// the attempt cap are dropped so the queue cannot wedge forever.
async function flush(): Promise<void> {
  if (flushing) return;
  flushing = true;
  try {
    for (const op of [...useOutbox.getState().ops]) {
      try {
        await runOp(op);
        useOutbox.getState().remove(op.id);
      } catch {
        if (op.attempts + 1 >= MAX_ATTEMPTS) {
          useOutbox.getState().remove(op.id);
        } else {
          useOutbox.getState().bumpAttempt(op.id);
        }
        break;
      }
    }
  } finally {
    flushing = false;
  }
}

// Mount once near the app root. Flushes on reconnect and on a steady interval
// while anything remains queued.
export function useSyncEngine(): void {
  const isOnline = useNetwork((s) => s.isOnline);
  const pending = useOutbox((s) => s.ops.length);

  useEffect(() => {
    if (isOnline && pending > 0) void flush();
  }, [isOnline, pending]);

  useEffect(() => {
    if (!isOnline || pending === 0) return;
    const t = setInterval(() => void flush(), RETRY_MS);
    return () => clearInterval(t);
  }, [isOnline, pending]);
}

// avoid unused import warning for the orders re-export alias
void setItemAvailability;
