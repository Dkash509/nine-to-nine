-- 9TO9 Shawarma: rider management.
-- Run after 0004_location.sql. Adds the delivery lifecycle, rider profiles with
-- a single live-location row per rider, RLS, realtime, and triggers that keep
-- the order status and timestamps in sync.

-- ---------------------------------------------------------------------------
-- 1. Rider profiles (one row per rider; holds the latest location)
-- ---------------------------------------------------------------------------
create table if not exists public.rider_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  vehicle_type text not null default 'motorbike',
  plate text,
  is_online boolean not null default false,
  current_lat double precision,
  current_lng double precision,
  location_updated_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.rider_profiles enable row level security;

-- A rider manages their own profile; staff read all; a customer may read the
-- live location of the rider currently delivering their own order.
create policy "rider manages own profile" on public.rider_profiles
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "staff read rider profiles" on public.rider_profiles
  for select using (public.is_staff());
-- The customer-reads-assigned-rider-location policy is defined after the
-- deliveries table exists (further down), since it references it.

-- ---------------------------------------------------------------------------
-- 2. Deliveries (the rider lifecycle, separate from the kitchen order status)
-- ---------------------------------------------------------------------------
create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  rider_id uuid references public.users(id) on delete set null,
  status text not null default 'assigned'
    check (status in ('assigned','accepted','collected','out_for_delivery','delivered','failed','cancelled')),
  assigned_at timestamptz default now(),
  accepted_at timestamptz,
  collected_at timestamptz,
  out_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.deliveries enable row level security;
create index if not exists deliveries_rider_idx on public.deliveries(rider_id);
create index if not exists deliveries_order_idx on public.deliveries(order_id);
-- One active delivery per order at a time (reassignment cancels the old row).
create unique index if not exists deliveries_one_active_per_order
  on public.deliveries(order_id)
  where status not in ('delivered','failed','cancelled');

create policy "rider reads own deliveries" on public.deliveries
  for select using (rider_id = auth.uid());
create policy "staff read all deliveries" on public.deliveries
  for select using (public.is_staff());
create policy "customer reads own order delivery" on public.deliveries
  for select using (exists (
    select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()
  ));
create policy "staff assign deliveries" on public.deliveries
  for insert with check (public.is_staff());
create policy "rider updates own delivery" on public.deliveries
  for update using (rider_id = auth.uid());
create policy "staff update deliveries" on public.deliveries
  for update using (public.is_staff());

-- Customer may read the live location of the rider on their active order
-- (defined here because it references public.deliveries).
create policy "customer reads assigned rider location" on public.rider_profiles
  for select using (exists (
    select 1 from public.deliveries d
    join public.orders o on o.id = d.order_id
    where d.rider_id = rider_profiles.user_id
      and o.customer_id = auth.uid()
      and d.status in ('accepted','collected','out_for_delivery')
  ));

-- ---------------------------------------------------------------------------
-- 3. Keep timestamps and the customer-facing order status in sync
-- ---------------------------------------------------------------------------
create or replace function public.sync_delivery() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'accepted' and new.accepted_at is null then new.accepted_at := now(); end if;
    if new.status = 'collected' and new.collected_at is null then new.collected_at := now(); end if;
    if new.status = 'out_for_delivery' and new.out_at is null then new.out_at := now(); end if;
    if new.status = 'delivered' and new.delivered_at is null then new.delivered_at := now(); end if;

    -- Reflect granular rider state onto the order the customer sees.
    if new.status = 'out_for_delivery' then
      update public.orders set status = 'out_for_delivery' where id = new.order_id;
    elsif new.status = 'delivered' then
      update public.orders set status = 'delivered' where id = new.order_id;
    end if;
  end if;
  return new;
end; $$;

drop trigger if exists delivery_sync on public.deliveries;
create trigger delivery_sync
  before update on public.deliveries
  for each row execute function public.sync_delivery();

-- Assigning a rider on the order creates the delivery row automatically.
create or replace function public.create_delivery_on_assign() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if new.rider_id is not null and (old.rider_id is null or old.rider_id is distinct from new.rider_id) then
    insert into public.deliveries (order_id, rider_id, status)
    values (new.id, new.rider_id, 'assigned')
    on conflict do nothing;
  end if;
  return new;
end; $$;

drop trigger if exists order_rider_assigned on public.orders;
create trigger order_rider_assigned
  after update on public.orders
  for each row execute function public.create_delivery_on_assign();

-- ---------------------------------------------------------------------------
-- 4. Realtime: deliveries (board updates) and rider_profiles (live location)
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.deliveries;
alter publication supabase_realtime add table public.rider_profiles;
