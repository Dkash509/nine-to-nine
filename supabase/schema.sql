-- 9TO9 Shawarma: Supabase schema
-- Run this in the Supabase SQL editor on a fresh project, top to bottom.
-- It creates tables, row level security, triggers, realtime, and a storage bucket.
--
-- Roles: customer, staff (kitchen), manager, rider, admin.
-- One shared project serves customer, kitchen, manager, and future rider devices.

-- ---------------------------------------------------------------------------
-- 0. Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Users (mirrors auth.users, adds role and profile fields)
-- ---------------------------------------------------------------------------
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  email text,
  role text not null default 'customer'
    check (role in ('customer','staff','manager','rider','admin')),
  created_at timestamptz not null default now()
);
alter table public.users enable row level security;

-- Helper: is the current user kitchen staff, a manager, or an admin?
create or replace function public.is_staff() returns boolean
  language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role in ('staff','manager','admin')
  );
$$;

-- Helper: is the current user a manager or admin (can manage roles, menu)?
create or replace function public.is_manager() returns boolean
  language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role in ('manager','admin')
  );
$$;

-- Create a public.users row automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, full_name, phone, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.phone, new.raw_user_meta_data->>'phone'),
    new.email
  );
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Stop a normal user from escalating their own role. Only managers/admins
-- may change the role column.
create or replace function public.guard_role_change() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_manager() then
    new.role := old.role;
  end if;
  return new;
end; $$;

drop trigger if exists guard_user_role on public.users;
create trigger guard_user_role
  before update on public.users
  for each row execute function public.guard_role_change();

create policy "read own user row" on public.users
  for select using (auth.uid() = id);
create policy "staff read all users" on public.users
  for select using (public.is_staff());
create policy "update own user row" on public.users
  for update using (auth.uid() = id);
create policy "manager updates any user" on public.users
  for update using (public.is_manager());

-- ---------------------------------------------------------------------------
-- 2. Menu categories
-- ---------------------------------------------------------------------------
create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order int not null default 0
);
alter table public.menu_categories enable row level security;

create policy "menu categories are public" on public.menu_categories
  for select using (true);
create policy "managers write categories" on public.menu_categories
  for all using (public.is_manager()) with check (public.is_manager());

-- ---------------------------------------------------------------------------
-- 3. Menu items
-- ---------------------------------------------------------------------------
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.menu_categories(id) on delete set null,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  available boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.menu_items enable row level security;

create policy "menu items are public" on public.menu_items
  for select using (true);
-- Kitchen staff can flip availability; managers can do anything.
create policy "staff toggle availability" on public.menu_items
  for update using (public.is_staff());
create policy "managers manage items" on public.menu_items
  for all using (public.is_manager()) with check (public.is_manager());

-- ---------------------------------------------------------------------------
-- 4. Orders
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  short_code text not null unique,
  customer_id uuid references public.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'placed'
    check (status in ('placed','accepted','preparing','ready','out_for_delivery','delivered','cancelled')),
  subtotal numeric(10,2) not null,
  delivery_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  payment_method text not null check (payment_method in ('airtel','mtn','cod')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','failed','refunded')),
  delivery_address text not null,
  notes text,
  rider_id uuid references public.users(id) on delete set null,
  rider_name text,
  rider_phone text,
  loyalty_awarded boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;

create index orders_customer_idx on public.orders(customer_id);
create index orders_rider_idx on public.orders(rider_id);
create index orders_status_idx on public.orders(status);

-- A customer (or guest) can create an order. Guests have customer_id null.
create policy "create order" on public.orders
  for insert with check (customer_id is null or customer_id = auth.uid());
-- Reads: staff see all, customers see their own, riders see assigned.
create policy "read own or assigned orders" on public.orders
  for select using (
    public.is_staff()
    or customer_id = auth.uid()
    or rider_id = auth.uid()
  );
-- Staff update any order; riders update only orders assigned to them.
create policy "staff update orders" on public.orders
  for update using (public.is_staff());
create policy "rider update assigned orders" on public.orders
  for update using (rider_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 5. Order items
-- ---------------------------------------------------------------------------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  quantity int not null check (quantity > 0),
  price numeric(10,2) not null
);
alter table public.order_items enable row level security;

create index order_items_order_idx on public.order_items(order_id);

create policy "read items of readable orders" on public.order_items
  for select using (exists (
    select 1 from public.orders o
    where o.id = order_id
      and (public.is_staff() or o.customer_id = auth.uid() or o.rider_id = auth.uid())
  ));
create policy "insert items with order" on public.order_items
  for insert with check (exists (
    select 1 from public.orders o
    where o.id = order_id
      and (o.customer_id is null or o.customer_id = auth.uid())
  ));

-- ---------------------------------------------------------------------------
-- 6. Loyalty transactions
-- ---------------------------------------------------------------------------
create table public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.users(id) on delete cascade,
  points int not null,
  reason text not null,
  created_at timestamptz not null default now()
);
alter table public.loyalty_transactions enable row level security;

create index loyalty_customer_idx on public.loyalty_transactions(customer_id);

create policy "read own loyalty" on public.loyalty_transactions
  for select using (customer_id = auth.uid() or public.is_staff());
create policy "staff write loyalty" on public.loyalty_transactions
  for insert with check (public.is_staff());

-- Award loyalty automatically when an order is delivered (1 point per 10 spent).
create or replace function public.award_loyalty() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'delivered' and old.status <> 'delivered'
     and not new.loyalty_awarded and new.customer_id is not null then
    insert into public.loyalty_transactions (customer_id, points, reason)
    values (new.customer_id, floor(new.total / 10)::int, 'order ' || new.short_code);
    new.loyalty_awarded := true;
  end if;
  return new;
end; $$;

drop trigger if exists award_loyalty_on_delivery on public.orders;
create trigger award_loyalty_on_delivery
  before update on public.orders
  for each row execute function public.award_loyalty();

-- ---------------------------------------------------------------------------
-- 7. Notifications
-- ---------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.notifications enable row level security;

create index notifications_user_idx on public.notifications(user_id);

create policy "read own notifications" on public.notifications
  for select using (user_id = auth.uid());
create policy "update own notifications" on public.notifications
  for update using (user_id = auth.uid());
create policy "staff create notifications" on public.notifications
  for insert with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- 8. Push tokens (Expo push notification architecture)
-- ---------------------------------------------------------------------------
create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  token text not null unique,
  platform text not null check (platform in ('ios','android','web')),
  created_at timestamptz not null default now()
);
alter table public.push_tokens enable row level security;

create policy "manage own push tokens" on public.push_tokens
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 9. Realtime: broadcast row changes to subscribed devices
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_items;
alter publication supabase_realtime add table public.menu_items;
alter publication supabase_realtime add table public.notifications;

-- ---------------------------------------------------------------------------
-- 10. Storage bucket for menu images
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

create policy "menu images are public" on storage.objects
  for select using (bucket_id = 'menu-images');
create policy "managers upload menu images" on storage.objects
  for insert with check (bucket_id = 'menu-images' and public.is_manager());
create policy "managers update menu images" on storage.objects
  for update using (bucket_id = 'menu-images' and public.is_manager());
