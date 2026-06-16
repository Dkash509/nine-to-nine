# Offline-first architecture

Both apps keep working through network interruptions. Connectivity is detected
with `@react-native-community/netinfo`; reads fall back to a local cache and
writes are queued and replayed when the connection returns.

## Goals
- Customer app: detect connectivity, show an offline banner, queue actions,
  auto-sync on reconnect.
- Staff app: keep viewing recent orders, cache the menu, sync automatically.
- Reliability over cleverness: never lose a staff action, never duplicate one.

## Building blocks (`src/offline/`)
| File | Responsibility |
| --- | --- |
| `network.ts` | `useNetwork` store + `startNetworkMonitor()` (NetInfo subscription) + `isOnlineNow()` for synchronous checks |
| `OfflineBanner.tsx` | Top strip: "offline" while disconnected, "syncing N changes" while draining the queue, hidden otherwise |
| `cache.ts` | Generic timestamped AsyncStorage cache (stale-while-revalidate) |
| `staffCache.ts` | Cached orders and menu snapshots + optimistic patches |
| `outbox.ts` | Persisted FIFO queue of pending writes (`useOutbox`) |
| `syncEngine.ts` | `useSyncEngine()` drains the outbox on reconnect and on an interval |
| `staffActions.ts` | Offline-aware writes: patch cache, then send or queue |

## Flow

```
                 online                         offline
read    fetch from Supabase            read last cached snapshot
        -> render + cache              -> render (stale-while-revalidate)

write   patch cache (optimistic)       patch cache (optimistic)
        -> send to Supabase            -> enqueue in outbox (persisted)
        -> realtime reconciles         -> banner shows "offline"

reconnect:  NetInfo fires -> useSyncEngine flushes outbox (FIFO)
            -> each op sent -> removed on success, retried on failure
            -> screens refetch fresh and replace optimistic state
```

## Sync strategy
- **Reads: stale-while-revalidate.** `useStaffOrders` and the inventory screen
  render the cached snapshot immediately, then, when online, fetch fresh, show it,
  and overwrite the cache. On reconnect they refetch automatically.
- **Writes: optimistic + outbox.** `changeOrderStatus` and `toggleItemAvailability`
  patch the local cache first (so the screen updates instantly), then send if
  online or enqueue if not. Realtime then reconciles every device.
- **Persistence.** The outbox is stored in AsyncStorage, so queued actions
  survive an app restart while still offline.

## Conflict resolution
- **Idempotency.** Every queued op has a stable id and targets a specific row
  with a deterministic value, so replaying it is safe. Customer order creation
  (Phase 2) keys on the client-generated `short_code`, so a retried "place order"
  upserts rather than duplicating.
- **Order status: monotonic, then last-write-wins.** The kitchen pipeline only
  moves forward (placed -> accepted -> preparing -> ready -> out_for_delivery ->
  delivered), with `cancelled` terminal. The server keeps the most advanced
  status; if two devices set the same step, `updated_at` decides. The status
  timestamp columns from migration 0003 make this deterministic.
- **Inventory availability: last-write-wins** by `updated_at`. A boolean has no
  meaningful merge, so the most recent toggle wins and realtime broadcasts it.

## Retry mechanism
- The engine flushes on two triggers: connectivity returning, and a 15 second
  interval while the queue is non-empty.
- Flush is FIFO and stops at the first failure to preserve order; the failed op
  is retried next cycle.
- Each failed attempt increments a counter; after 8 attempts an op is dropped so
  a permanently-bad action cannot wedge the queue. (Tune `MAX_ATTEMPTS` /
  `RETRY_MS` in `syncEngine.ts`; swap the fixed interval for exponential backoff
  if you expect long outages.)

## What works today vs Phase 2
- Working now: connectivity detection, offline banner in both apps, staff order
  and menu caching, offline-tolerant staff order detail, queue + auto-sync for
  staff status changes and inventory toggles, persisted outbox, demo mode.
- Phase 2 (needs the live Supabase order cutover): routing customer order
  placement through the same outbox so an order placed offline syncs on
  reconnect. The queue, idempotency, and engine are already in place; only the
  customer create-order call needs to enqueue when offline.

## Testing it
Run either app, then toggle airplane mode on the phone:
1. The offline banner appears.
2. Previously loaded orders and menu still render (served from cache).
3. In the staff app, change an order status or toggle an item; the UI updates and
   the banner shows a pending count.
4. Turn airplane mode off; the banner switches to "syncing" and the queue drains.
