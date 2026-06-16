# 9TO9 Staff App

The staff app and the customer app are one codebase, two builds. The build that
runs is chosen by `EXPO_PUBLIC_APP_VARIANT`. This shares the theme, Supabase
client, types, services, and components with no duplication.

## Run it

```bash
# Customer app (default)
EXPO_PUBLIC_APP_VARIANT=customer npx expo start -c

# Staff app
EXPO_PUBLIC_APP_VARIANT=staff npx expo start -c
```

On Windows PowerShell, set it in `.env` instead and run `npx expo start -c`.

Unlike the customer app, the staff app is Supabase-required: it manages live
shared data, so it has no offline-local mode. With no keys it shows a
"backend not configured" screen.

## Shipping as two store apps
For production, an `app.config.ts` reads `EXPO_PUBLIC_APP_VARIANT` and sets a
distinct `name`, `slug`, `ios.bundleIdentifier`, `android.package`, and icon per
variant, so each builds and submits as its own app off the same source.

## Authentication and roles
Staff sign in with email and password (created by the owner). On sign in the app
loads `public.users.role` and only `staff`, `manager`, or `admin` may enter; any
other account sees "staff access only" and is signed out.

| Role | In app | Capabilities |
| --- | --- | --- |
| `staff` (kitchen) | yes | Orders board, advance status, accept/reject, inventory toggle, alerts |
| `manager` | yes | All of kitchen, plus revenue figures and rider assignment |
| `admin` | yes | All of manager (and future role management) |
| `rider` | future | Sees and updates only orders assigned to them |
| `customer` | no | Blocked from the staff app |

Helpers live in `src/staff/roles.ts` (`isStaffRole`, `isManagerRole`,
`roleLabel`). Promote a user once in SQL:

```sql
update public.users set role = 'manager' where id = '<auth-user-id>';
```

## Features

- **Dashboard** (`StaffDashboard`): today's revenue (manager), today's orders,
  active orders, pending, and most sold items (from the `v_most_ordered_items`
  view). Pull to refresh; counters update live from the realtime orders feed.
- **Orders** (`OrdersBoard` + `StaffOrderDetail`): live board grouped by stage
  (New, Accepted, Preparing, Ready, Out for delivery). Detail shows customer,
  address, items, totals, and payment. Actions: accept, reject, preparing,
  ready, send for delivery, delivered. Managers can assign a rider.
- **Inventory** (`InventoryScreen`): enable or disable any menu item. Changes
  write to `menu_items.available` and propagate to customer and staff devices in
  real time.
- **Alerts** (`StaffAlerts`): new orders awaiting action and items currently
  disabled.
- **Settings** (`StaffSettings`): staff profile, role, app version, logout.

## Real-time
The orders board, dashboard, inventory, and alerts all subscribe through
`useRealtimeTable` (`orders`, `menu_items`). A new order placed by a customer
appears on every kitchen device within a second, and a status change made on one
device updates the others immediately.

## Database
`supabase/migrations/0003_staff_app.sql` adds:
- `staff_activity`: an audit log; a trigger records every order status change
  with the acting staff id.
- Order status timestamps (`accepted_at`, `ready_at`, `picked_up_at`,
  `delivered_at`) for SLA reporting and the rider app.

## Designed for the future rider app
- The `rider` role and `orders.rider_id` / `rider_name` / `rider_phone` already
  exist. Managers assign a rider in `StaffOrderDetail`.
- RLS policy "rider update assigned orders" already scopes a rider to only their
  orders, so the rider app is a third variant
  (`EXPO_PUBLIC_APP_VARIANT=rider`) that lists `orders where rider_id =
  auth.uid()`, shows pickup and dropoff, and advances `out_for_delivery` to
  `delivered`. The `picked_up_at` / `delivered_at` stamps give delivery-time
  analytics with no further schema work.

## File map (staff)
```
src/
  config/env.ts                 APP_VARIANT, isStaffApp
  CustomerApp.tsx               customer root (extracted)
  staff/
    StaffApp.tsx                gate + tab shell
    roles.ts                    role helpers
    orderStatus.ts              status labels, pipeline, tones
    useStaffOrders.ts           live orders hook
    screens/
      StaffLogin.tsx
      StaffDashboard.tsx
      OrdersBoard.tsx
      StaffOrderDetail.tsx
      InventoryScreen.tsx
      StaffAlerts.tsx
      StaffSettings.tsx
  services/analytics.ts         most-sold (and room for more views)
App.tsx                         variant switch
```
