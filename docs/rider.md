# Rider management

The rider app is the third build variant (`EXPO_PUBLIC_APP_VARIANT=rider`),
sharing the theme, Supabase client, types, services, offline layer, and maps with
the customer and staff apps.

## Run it
```bash
EXPO_PUBLIC_APP_VARIANT=rider EXPO_PUBLIC_DEMO=1 npx expo start -c   # demo, sample deliveries
EXPO_PUBLIC_APP_VARIANT=rider npx expo start -c                      # live (needs Supabase)
```
Riders sign in with email and password; only `rider` (and `admin`) accounts pass
the gate. Demo mode signs in as a sample rider and seeds deliveries.

## Delivery workflow
The kitchen order status stays customer-facing; the rider has a finer lifecycle
in a separate `deliveries` row:

```
assigned -> accepted -> collected -> out_for_delivery -> delivered
                                                      \-> failed
```
A DB trigger mirrors the rider state onto the order: `out_for_delivery` and
`delivered` update `orders.status`, and timestamps are stamped per transition.
Assigning a rider on the order auto-creates the `assigned` delivery row.

## Features
- **Dashboard** (`RiderDeliveries`): new assignments and in-progress deliveries,
  live via realtime.
- **Delivery detail** (`RiderDeliveryDetail`): map with the drop-off pin and the
  rider's own location, one-tap **Navigate** (opens Google/Apple Maps), call the
  customer, COD amount, and the single action button that advances the workflow.
- **History** (`RiderHistory`): delivered, failed, and cancelled deliveries.
- **Settings** (`RiderSettings`): online toggle, profile, app version, logout.

## GPS tracking (battery-conscious)
`useRiderTracking` (`src/rider/useRiderTracking.ts`) runs only while a delivery
is active and the screen is open. It uses `expo-location`'s `watchPositionAsync`
with **Balanced accuracy**, **15 s / 75 m throttling**, and stops on completion or
unmount. Each update upserts the single `rider_profiles` row (not a history
insert), keeping writes low.

For battery and scale at higher accuracy or background tracking:
- Background tracking (app closed) needs a development build, `expo-task-manager`,
  and `startLocationUpdatesAsync` with `deferredUpdatesInterval`. Foreground is
  the Expo Go baseline.
- Throttle harder when far from the destination, tighten as it nears.
- Pause updates when stationary (the `distanceInterval` already does most of this).

## Customer live tracking
The customer tracking screen shows the rider name, phone, a map (shop + drop-off
pins), and an estimated arrival. The live rider marker is driven by Supabase
Realtime: the customer subscribes to the assigned rider's `rider_profiles` row
(scoped by RLS so a customer only sees the rider currently delivering their
order) and moves the marker on each update. In local/demo mode there is no live
backend, so the map shows the route context and the ETA.

## Database (migration 0005)
- `rider_profiles`: one row per rider with vehicle, plate, `is_online`, and the
  latest `current_lat` / `current_lng` / `location_updated_at`.
- `deliveries`: the lifecycle above, with per-transition timestamps. A partial
  unique index allows only one active delivery per order (reassignment).
- RLS: riders see and update only their own deliveries; staff manage all;
  customers read the delivery and live rider location for their own order only.
- Triggers: `sync_delivery` (timestamps + order status), `create_delivery_on_assign`.
- Realtime: `deliveries` and `rider_profiles`.

## Scalability
- Location writes are one upsert per rider; thousands of riders are fine. For
  very high frequency, move location to a Supabase Realtime **broadcast** channel
  (no DB writes) and persist a snapshot every minute.
- Assignment is currently manual (a manager picks the rider in the staff app).
  Auto-assignment can use `nearest_shop` plus a nearest-available-rider query
  (add PostGIS for fast radius / KNN over `rider_profiles` locations).
- The `deliveries` table is the audit trail for delivery SLAs and rider payouts.

## Implementation status
- Done: variant + gate + demo, dashboard, detail with map and workflow, history,
  settings, GPS tracking hook, deliveries + rider-location services, customer
  tracking map, migration 0005, this doc.
- Next (server cutover): run the migration on the live project, and subscribe the
  customer tracking screen to the assigned rider's live `rider_profiles` row.
