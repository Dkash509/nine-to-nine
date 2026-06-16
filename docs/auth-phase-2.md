# Authentication Phase 2: Supabase staff accounts

Status: planned, not yet implemented.
Owner decision: introduce this only when one of the triggers below is true.

This document is the ready to use blueprint for upgrading from the current local PIN gate to real, server enforced staff authentication. Nothing here is wired up yet. The app today runs fully on device with a hashed PIN gating the kitchen (see `src/store/staff.ts` and `src/screens/StaffGate.tsx`).

---

## 1. Why this is "later" and not "now"

The current threat is a curious customer reaching kitchen functions on a single device. A local PIN with a lockout closes that gap completely. Supabase auth protects a backend, and right now there is no backend: orders, menu, and stock live in AsyncStorage on one device.

Introduce Supabase when any of these become true:

1. You run more than one device and they must show the same orders (a kitchen tablet plus the owner's phone).
2. You want named staff accounts with an audit trail of who did what.
3. You want to manage orders or the menu remotely.
4. You want to revoke a single staff member's access without changing everyone's PIN.

Until then, the PIN gate is the right sized control.

---

## 2. Architecture overview

```
Customer app  ->  Supabase (Postgres + Auth + Realtime)  <-  Kitchen app
                        |
                        |- auth.users        (managed by Supabase Auth)
                        |- public.profiles   (role: customer | staff | admin)
                        |- public.menu_items
                        |- public.orders     (Realtime enabled)
                        |- public.order_items
```

- Staff sign in with email and password (or phone OTP). Their `profiles.role` decides whether the kitchen unlocks.
- Customers can stay anonymous (checkout by name and phone as today) or get optional accounts later.
- Row Level Security (RLS) enforces, on the server, that a customer can never read another customer's data and can never act as the kitchen. This is the real boundary that the local PIN only approximates.
- Realtime pushes new orders to the kitchen instantly, replacing the current shared AsyncStorage trick.

---

## 3. Database structure

Run these in the Supabase SQL editor in order.

### 3.1 Profiles and a staff helper

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','staff','admin')),
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- Create a profile automatically when a new auth user signs up.
create function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.phone);
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Reusable check: is the current user kitchen staff or an admin?
create function public.is_staff() returns boolean
  language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('staff','admin')
  );
$$;

-- Policies for profiles.
create policy "read own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "admin reads all profiles" on public.profiles
  for select using (exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "admin updates roles" on public.profiles
  for update using (exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
```

### 3.2 Menu and stock

```sql
create table public.menu_items (
  id text primary key,
  name text not null,
  category text not null,
  description text,
  price numeric not null,
  image_url text,
  prep_minutes int not null default 8,
  in_stock boolean not null default true
);
alter table public.menu_items enable row level security;

-- Anyone may read the menu (the customer app is unauthenticated).
create policy "menu is public" on public.menu_items
  for select using (true);

-- Only staff may change items or toggle stock.
create policy "staff edits menu" on public.menu_items
  for update using (public.is_staff());
create policy "staff inserts menu" on public.menu_items
  for insert with check (public.is_staff());
```

### 3.3 Orders and order items

```sql
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  short_code text not null unique,
  customer_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'placed'
    check (status in ('placed','accepted','preparing','ready','out_for_delivery','delivered','cancelled')),
  subtotal numeric not null,
  delivery_fee numeric not null default 0,
  total numeric not null,
  payment text not null check (payment in ('airtel','mtn','cod')),
  address text not null,
  notes text,
  rider_name text,
  rider_phone text,
  loyalty_earned int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id text references public.menu_items(id),
  name text not null,
  price numeric not null,
  qty int not null
);
alter table public.order_items enable row level security;

-- Customers may create orders. Staff may read all and update status or rider.
create policy "anyone creates an order" on public.orders
  for insert with check (true);

create policy "owner or staff reads orders" on public.orders
  for select using (public.is_staff() or customer_id = auth.uid());

create policy "staff updates orders" on public.orders
  for update using (public.is_staff());

-- Order items follow their parent order.
create policy "read items of readable orders" on public.order_items
  for select using (exists (
    select 1 from public.orders o
    where o.id = order_id and (public.is_staff() or o.customer_id = auth.uid())));

create policy "insert items with order" on public.order_items
  for insert with check (true);
```

### 3.4 Realtime for the kitchen

```sql
-- Push new and changed orders to subscribed kitchen clients.
alter publication supabase_realtime add table public.orders;
```

---

## 4. Authentication strategy

### 4.1 Staff
- Sign in: email and password, created by the owner in the Supabase dashboard, or phone OTP if the team prefers numbers.
- The first admin is promoted once by hand in SQL:
  ```sql
  update public.profiles set role = 'admin' where id = '<owner-auth-uid>';
  ```
- After that, the admin grants `staff` to new hires (allowed by the "admin updates roles" policy). No code change to onboard staff.

### 4.2 Customers
- Stay anonymous for now: they still check out with name and phone, and `orders.customer_id` is null.
- Optional later: give customers accounts (phone OTP) so order history and loyalty follow them across devices. When you do, set `customer_id = auth.uid()` on insert and the existing "owner or staff reads orders" policy already scopes their history correctly.

---

## 5. App integration

### 5.1 Dependencies (SDK 54 compatible)

```bash
npx expo install @supabase/supabase-js react-native-url-polyfill
# @react-native-async-storage/async-storage is already installed
```

### 5.2 Client

```ts
// src/services/supabase.ts
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
```

Put the values in `.env` (both are safe to ship in the client; RLS is what protects the data):

```
EXPO_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

### 5.3 Gating the kitchen by role instead of by PIN

The `StaffGate` screen stays, but on success it now signs in and checks the role:

```ts
const { data: auth, error } = await supabase.auth.signInWithPassword({ email, password });
if (error) { /* show error */ return; }
const { data: profile } = await supabase
  .from('profiles')
  .select('role')
  .eq('id', auth.user.id)
  .single();
if (profile?.role === 'staff' || profile?.role === 'admin') {
  enterKitchen();          // existing session action, unchanged
} else {
  await supabase.auth.signOut();
  // show "this account is not staff"
}
```

`enterKitchen()` and `exitKitchen()` in `src/store/session.ts` do not change. Only what unlocks them changes.

### 5.4 Replacing local stores with Supabase

- `useOrders`: customer `place()` becomes an insert into `orders` plus `order_items`. The kitchen subscribes with `supabase.channel('orders').on('postgres_changes', ...)` so new orders appear live.
- `useStock` / menu manager: stock toggles become an update to `menu_items.in_stock`.
- Loyalty: compute from the customer's delivered orders server side, or keep the current client calculation if customers remain anonymous.

Keep the Zustand stores as the in memory cache and write through to Supabase, so screens do not need large rewrites.

---

## 6. Migration order (when you pull the trigger)

1. Create the Supabase project and run the SQL in section 3.
2. Seed `menu_items` from `src/data/menu.ts`.
3. Add the client (section 5.2) and the `.env` values.
4. Switch `StaffGate` to Supabase sign in (section 5.3). Keep the PIN path as an offline fallback.
5. Move order create and read to Supabase, add the realtime subscription in the kitchen dashboard.
6. Move stock toggles to Supabase.
7. Remove the local hashed PIN only if you decide you no longer want an offline kitchen unlock.

---

## 7. Keep the PIN as an offline fallback

A shawarma shop's internet can drop. Recommended: keep `src/store/staff.ts` and the PIN unlock as a fallback when there is no Supabase session or no network, and use Supabase staff sign in as the primary path when online. This gives you server enforced security when connected and a working kitchen when not.

---

## 8. Security notes

- The anon key is public by design. RLS, not the key, is the protection. Every table above has RLS enabled with explicit policies, so a leaked anon key cannot read other customers' data or act as staff.
- Use `security definer` carefully: `is_staff()` and `handle_new_user()` set `search_path` explicitly to avoid search path attacks.
- Never put the Supabase service role key in the app. It bypasses RLS and belongs only on a trusted server.
