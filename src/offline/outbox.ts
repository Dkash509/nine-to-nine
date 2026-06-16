import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../store/storage';
import { uuid } from '../utils/id';
import type { OrderStatus } from '../types/database';

// A queued write that could not reach the server. Each op carries a stable id so
// replays are idempotent (the server uses where-guards / upserts keyed on it).
export type OutboxPayload =
  | { kind: 'update_order_status'; orderId: string; status: OrderStatus }
  | { kind: 'set_item_availability'; itemId: string; available: boolean };

export type OutboxOp = OutboxPayload & {
  id: string;
  createdAt: number;
  attempts: number;
};

type OutboxState = {
  ops: OutboxOp[];
  enqueue: (payload: OutboxPayload) => void;
  remove: (id: string) => void;
  bumpAttempt: (id: string) => void;
};

export const useOutbox = create<OutboxState>()(
  persist(
    (set, get) => ({
      ops: [],
      enqueue: (payload) =>
        set({ ops: [...get().ops, { ...payload, id: uuid(), createdAt: Date.now(), attempts: 0 }] }),
      remove: (id) => set({ ops: get().ops.filter((o) => o.id !== id) }),
      bumpAttempt: (id) =>
        set({ ops: get().ops.map((o) => (o.id === id ? { ...o, attempts: o.attempts + 1 } : o)) }),
    }),
    {
      // Persisted so queued actions survive an app restart while offline.
      name: 'ntn.outbox.v1',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
