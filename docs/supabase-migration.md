# Supabase migration: audit and Phase 2 cutover checklist

This file records the architecture audit and the exact remaining work to make
Supabase the live source of truth. Phase 1 (foundation) is already in the repo
and config gated, so the app runs locally with no keys today.

---

## A. Architecture audit

### 1. Current architecture
- UI: React Native (Expo SDK 54), hand-rolled stack navigation in `App.tsx`
  (`CustomerNav` and `SellerNav`).
- State: Zustand stores (`cart`, `orders`, `session`, `staff`, `useStock`,
  and now `auth`, `preferences`), each persisted to AsyncStorage.
- Backend: none in the live path yet. An order is visible to the kitchen only
  because both roles render the same in-memory store on one device.
- Auth: local only. Customer is a typed name and phone; the kitchen is gated by
  a local hashed PIN (`src/store/staff.ts`).

### 2. Current weaknesses
- Single device island: two phones never share data.
- No durable source of truth: clearing app data wipes orders, loyalty, stock.
- No real identity: any device can claim any customer; loyalty is unverifiable.
- No concurrency model for two staff acting at once.
- Menu and stock are local, so a manager cannot change them for everyone.

### 3. Risks of staying local
- The core delivery use case (customer orders, kitchen sees it, rider delivers)
  is impossible across devices.
- Data loss on reinstall or OS storage clear.
- No server side record of payments, loyalty, or revenue.
- No real security boundary on the data itself.

### 4. Migration strategy
Introduce Supabase as a config gated backend behind a thin service layer, then
cut over one domain at a time while the Zustand stores keep their shape and the
screens keep their props. The local PIN stays as an offline fallback.

### 5. Database design
See `supabase/schema.sql`. Tables: users, menu_categories, menu_items, orders,
order_items, loyalty_transactions, notifications, push_tokens. Identity is
`auth.users` plus a `public.users` row carrying `role`.

### 6. Authentication strategy
One shared project. Customers self register (email and password). Staff,
manager, and rider accounts are created by the owner and gated server side by
`users.role` through RLS. Sessions persist via the Supabase AsyncStorage adapter.

### 7. Realtime strategy
The publication `supabase_realtime` carries `orders`, `order_items`,
`menu_items`, and `notifications`. Devices subscribe with `useRealtimeTable`
(`src/hooks/useRealtime.ts`). Open apps stay in sync over WebSocket; push
notifications (Phase 3) cover closed apps.

---

## B. Phases

- Phase 1 (done): client, typed schema, auth, preferences, realtime hook, push
  scaffold, Profile and Settings, SQL, setup guide. App still runs locally.
- Phase 2 (this checklist): make orders, menu, and stock read and write through
  Supabase with realtime. Needs a live project to test.
- Phase 3 (later): Expo push notifications on top of `push_tokens`.

---

## C. Phase 2 cutover checklist

Do these in order, against a live project, verifying after each step. Keep the
local stores as the in memory cache; only change where they read and write.

### C0. Connect
- [ ] Create the Supabase project, run `supabase/schema.sql` then `supabase/seed.sql`.
- [ ] Put URL and anon key in `.env`, restart with `npx expo start -c`.
- [ ] Confirm `isSupabaseConfigured` is true (Settings shows "Sign in or create account").

### C1. Menu (read path first, lowest risk)
- [ ] In `src/data/menu.ts` consumers, add a Supabase loader using
      `listMenuItems` and `listCategories` from `src/services/menu.ts`.
- [ ] Map `MenuItemRow` to the existing `MenuItem` shape (see data mapping below).
- [ ] Subscribe with `useRealtimeTable({ table: 'menu_items', ... })` so
      availability changes appear live on customer and kitchen devices.
- [ ] Keep the local `MENU` array as the fallback when Supabase is not configured.
- [ ] Verify: toggle availability on a kitchen device, watch a customer device update.

### C2. Stock (manager and kitchen write path)
- [ ] In `MenuManagerScreen`, call `setItemAvailability(id, available)` instead of
      only toggling `useStock`.
- [ ] Drive `useStock` from `menu_items.available` via the realtime subscription.
- [ ] Verify: availability persists across reinstall and shows on all devices.

### C3. Orders (the core sync)
- [ ] In `useOrders.place`, call `createOrder` from `src/services/orders.ts`,
      splitting the cart into an `OrderInsert` plus `order_items`.
- [ ] Set `customer_id` to the signed in user id when available, else null (guest).
- [ ] In the kitchen `DashboardScreen`, load with `listOrders` and subscribe with
      `useRealtimeTable({ table: 'orders', event: '*' })` so new orders pop in live.
- [ ] In the customer `TrackingScreen` and `OrdersScreen`, load with
      `listCustomerOrders` and subscribe filtered by `customer_id`.
- [ ] Move status changes (`OrderDetailScreen`) to `updateOrderStatus`.
- [ ] Move rider assignment to `assignRider`.
- [ ] Verify: place an order on phone A, accept and progress it on kitchen B,
      watch phone A update at each step.

### C4. Loyalty
- [ ] Stop computing loyalty on the client for signed in users; read it from
      `loyalty_transactions` (the DB trigger awards points on delivery).
- [ ] Keep the local calculation for guests who are not signed in.
- [ ] Verify: a delivered order adds points visible on the customer device.

### C5. Notifications (in app)
- [ ] In Settings or a new bell screen, load `listNotifications(userId)` and mark
      read with `markNotificationRead`.
- [ ] Subscribe with `useRealtimeTable({ table: 'notifications', filter: 'user_id=eq.<id>' })`.

### C6. Auth gating for staff (optional hardening)
- [ ] When Supabase is configured, prefer Supabase staff sign in over the PIN:
      after sign in, check `users.role in ('staff','manager','admin')` to unlock
      the kitchen. Keep the PIN as the offline fallback.

### C7. Cleanups
- [ ] Remove any now dead local-only branches that the cutover replaced.
- [ ] Confirm no `any` types crept in, run `tsc --noEmit`.
- [ ] Confirm the iOS and Android bundles compile.

---

## D. Data mapping

### Menu item: `MenuItemRow` to local `MenuItem`
| Local `MenuItem` | Source |
| --- | --- |
| id | `menu_items.id` |
| name | `menu_items.name` |
| description | `menu_items.description` |
| price | `menu_items.price` |
| image | `menu_items.image_url` |
| category | join `menu_categories.name`, lowercased to the local category id |
| inStock | `menu_items.available` |

### Order: local order to `orders` + `order_items`
| DB column | Source in local order |
| --- | --- |
| short_code | `order.shortCode` |
| customer_id | signed in user id or null |
| customer_name | `order.customerName` |
| customer_phone | `order.customerPhone` |
| status | `order.status` (values already match) |
| subtotal, delivery_fee, total | same fields |
| payment_method | `order.payment` (airtel, mtn, cod) |
| delivery_address | `order.address.fullAddress` |
| notes | `order.address.notes` |
| order_items[].item_name | `item.name` |
| order_items[].quantity | `item.qty` |
| order_items[].price | `item.price` |

---

## E. Two device test plan
1. Phone A signed in as a customer, device B signed in as staff (manager role).
2. A places an order. B sees it appear within a second without refreshing.
3. B accepts, cooks, marks ready, assigns a rider, marks out for delivery.
4. A sees each status change live on the tracking screen.
5. B marks delivered. A sees delivered and the loyalty points increment.
6. B toggles a menu item unavailable. A sees it greyed out live.

---

## F. Fallback and safety
- Everything stays config gated: with no keys the app runs fully local.
- The kitchen PIN remains an offline fallback even after Supabase staff auth.
- No customer or kitchen screen is rebuilt; only the data source behind the
  existing stores changes.
