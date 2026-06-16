-- 9TO9 Shawarma: location services.
-- Run after 0003_staff_app.sql. Adds shop branches, geo fields on saved
-- addresses and orders, and helper functions for distance and nearest branch.

-- ---------------------------------------------------------------------------
-- 1. Shops (branches). Origin points for delivery distance. Multi-branch ready.
-- ---------------------------------------------------------------------------
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  latitude double precision not null,
  longitude double precision not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.shops enable row level security;

create policy "shops are public" on public.shops
  for select using (active);
create policy "managers manage shops" on public.shops
  for all using (public.is_manager()) with check (public.is_manager());

insert into public.shops (name, phone, latitude, longitude)
values ('9TO9 Shawarma', '+260978884148', -15.3875, 28.3228)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 2. Geo fields on saved addresses (customer_addresses from 0002)
-- ---------------------------------------------------------------------------
alter table public.customer_addresses
  add column if not exists category text not null default 'other'
    check (category in ('home','work','other'));
alter table public.customer_addresses add column if not exists address text;
alter table public.customer_addresses add column if not exists latitude double precision;
alter table public.customer_addresses add column if not exists longitude double precision;
alter table public.customer_addresses add column if not exists notes text;

-- ---------------------------------------------------------------------------
-- 3. Geo + estimate snapshot on orders
-- ---------------------------------------------------------------------------
alter table public.orders add column if not exists delivery_lat double precision;
alter table public.orders add column if not exists delivery_lng double precision;
alter table public.orders add column if not exists distance_km numeric(6,2);
alter table public.orders add column if not exists shop_id uuid references public.shops(id);

-- ---------------------------------------------------------------------------
-- 4. Distance helpers (haversine). For heavy geo workloads enable PostGIS and
--    use geography(Point) with ST_DistanceSphere instead.
-- ---------------------------------------------------------------------------
create or replace function public.haversine_km(
  lat1 double precision, lng1 double precision,
  lat2 double precision, lng2 double precision
) returns double precision
  language sql immutable as $$
  select 6371 * 2 * asin(least(1, sqrt(
    sin(radians(lat2 - lat1) / 2) ^ 2 +
    cos(radians(lat1)) * cos(radians(lat2)) *
    sin(radians(lng2 - lng1) / 2) ^ 2
  )));
$$;

-- Nearest active branch to a customer point. Used to route orders per branch.
create or replace function public.nearest_shop(lat double precision, lng double precision)
  returns table (id uuid, name text, distance_km double precision)
  language sql stable as $$
  select s.id, s.name, public.haversine_km(s.latitude, s.longitude, lat, lng) as distance_km
  from public.shops s
  where s.active
  order by distance_km asc
  limit 1;
$$;
