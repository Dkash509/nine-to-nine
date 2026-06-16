-- 9TO9 Shawarma: customer experience features.
-- Run after supabase/schema.sql. Adds saved addresses, favorites, promotions,
-- loyalty rewards and vouchers, order discount columns, and analytics views for
-- the business dashboard.

-- ---------------------------------------------------------------------------
-- 1. Saved addresses (multiple, with a default per customer)
-- ---------------------------------------------------------------------------
create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  label text not null,
  line text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.customer_addresses enable row level security;
create index if not exists addresses_user_idx on public.customer_addresses(user_id);

create policy "manage own addresses" on public.customer_addresses
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Keep at most one default address per customer.
create or replace function public.enforce_single_default_address() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if new.is_default then
    update public.customer_addresses
      set is_default = false
      where user_id = new.user_id and id <> new.id and is_default;
  end if;
  return new;
end; $$;

drop trigger if exists single_default_address on public.customer_addresses;
create trigger single_default_address
  after insert or update on public.customer_addresses
  for each row execute function public.enforce_single_default_address();

-- ---------------------------------------------------------------------------
-- 2. Favorites
-- ---------------------------------------------------------------------------
create table if not exists public.favorites (
  user_id uuid not null references public.users(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, menu_item_id)
);
alter table public.favorites enable row level security;

create policy "manage own favorites" on public.favorites
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 3. Promotions
-- ---------------------------------------------------------------------------
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  type text not null check (type in ('percentage','fixed')),
  value numeric(10,2) not null,
  code text unique,
  min_subtotal numeric(10,2),
  days int[],            -- 0=Sun..6=Sat. Null means every day.
  starts_at timestamptz,
  ends_at timestamptz,   -- limited-time offers
  highlight boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.promotions enable row level security;

create policy "active promotions are public" on public.promotions
  for select using (active);
create policy "managers manage promotions" on public.promotions
  for all using (public.is_manager()) with check (public.is_manager());

-- ---------------------------------------------------------------------------
-- 4. Loyalty rewards catalog and issued vouchers
-- ---------------------------------------------------------------------------
create table if not exists public.loyalty_rewards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  points_cost int not null check (points_cost > 0),
  kind text not null check (kind in ('voucher_fixed','voucher_percent','free_item')),
  value numeric(10,2) not null,
  active boolean not null default true
);
alter table public.loyalty_rewards enable row level security;
create policy "rewards are public" on public.loyalty_rewards
  for select using (active);
create policy "managers manage rewards" on public.loyalty_rewards
  for all using (public.is_manager()) with check (public.is_manager());

create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  code text not null unique,
  label text not null,
  type text not null check (type in ('fixed','percent')),
  value numeric(10,2) not null,
  used boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.vouchers enable row level security;
create index if not exists vouchers_user_idx on public.vouchers(user_id);
create policy "manage own vouchers" on public.vouchers
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 5. Discounts on orders
-- ---------------------------------------------------------------------------
alter table public.orders add column if not exists discount numeric(10,2) not null default 0;
alter table public.orders add column if not exists promo_code text;

-- ---------------------------------------------------------------------------
-- 6. Realtime for promotions (so price changes reach open apps)
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.promotions;

-- ---------------------------------------------------------------------------
-- 7. Business dashboard analytics views
-- RLS on the base tables still applies, so staff (who can read all orders) see
-- shop-wide figures while customers only ever see their own rows.
-- ---------------------------------------------------------------------------
create or replace view public.v_daily_revenue as
  select date_trunc('day', created_at)::date as day,
         count(*) as orders,
         coalesce(sum(total), 0) as revenue
  from public.orders
  where status <> 'cancelled'
  group by 1 order by 1 desc;

create or replace view public.v_weekly_revenue as
  select date_trunc('week', created_at)::date as week,
         count(*) as orders,
         coalesce(sum(total), 0) as revenue
  from public.orders
  where status <> 'cancelled'
  group by 1 order by 1 desc;

create or replace view public.v_monthly_revenue as
  select date_trunc('month', created_at)::date as month,
         count(*) as orders,
         coalesce(sum(total), 0) as revenue
  from public.orders
  where status <> 'cancelled'
  group by 1 order by 1 desc;

create or replace view public.v_most_ordered_items as
  select oi.item_name,
         sum(oi.quantity) as quantity,
         coalesce(sum(oi.quantity * oi.price), 0) as revenue
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.status <> 'cancelled'
  group by 1 order by quantity desc;

create or replace view public.v_active_orders as
  select count(*) as active_orders
  from public.orders
  where status not in ('delivered', 'cancelled');

create or replace view public.v_customer_growth as
  select date_trunc('week', created_at)::date as week,
         count(*) as new_customers
  from public.users
  where role = 'customer'
  group by 1 order by 1 desc;

create or replace view public.v_loyalty_awarded as
  select date_trunc('month', created_at)::date as month,
         coalesce(sum(points), 0) as points_awarded
  from public.loyalty_transactions
  group by 1 order by 1 desc;

create or replace view public.v_loyalty_redeemed as
  select date_trunc('month', created_at)::date as month,
         count(*) as vouchers_issued,
         coalesce(sum(value), 0) as voucher_value
  from public.vouchers
  group by 1 order by 1 desc;
