-- 9TO9 Shawarma: staff app support.
-- Run after 0002_customer_features.sql. Adds a staff activity audit log, a
-- helper to record order status changes, and rider-readiness fields for the
-- future rider app. Existing roles (kitchen=staff, manager, admin, rider) and
-- the orders.rider_* columns from schema.sql are reused.

-- ---------------------------------------------------------------------------
-- 1. Staff activity audit log (accountability + analytics)
-- ---------------------------------------------------------------------------
create table if not exists public.staff_activity (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id) on delete set null,
  order_id uuid references public.orders(id) on delete cascade,
  action text not null,           -- e.g. status_change, rider_assigned, item_disabled
  detail text,
  created_at timestamptz not null default now()
);
alter table public.staff_activity enable row level security;
create index if not exists staff_activity_order_idx on public.staff_activity(order_id);
create index if not exists staff_activity_actor_idx on public.staff_activity(actor_id);

create policy "staff read activity" on public.staff_activity
  for select using (public.is_staff());
create policy "staff write activity" on public.staff_activity
  for insert with check (public.is_staff());

-- Record every order status change automatically, with who did it.
create or replace function public.log_order_status_change() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into public.staff_activity (actor_id, order_id, action, detail)
    values (auth.uid(), new.id, 'status_change', old.status || ' -> ' || new.status);
  end if;
  return new;
end; $$;

drop trigger if exists order_status_audit on public.orders;
create trigger order_status_audit
  after update on public.orders
  for each row execute function public.log_order_status_change();

-- ---------------------------------------------------------------------------
-- 2. Rider readiness (for the future rider app)
-- orders.rider_id, rider_name, rider_phone already exist (schema.sql).
-- Add status timestamps that a rider app and analytics will use.
-- ---------------------------------------------------------------------------
alter table public.orders add column if not exists accepted_at timestamptz;
alter table public.orders add column if not exists ready_at timestamptz;
alter table public.orders add column if not exists picked_up_at timestamptz;
alter table public.orders add column if not exists delivered_at timestamptz;

create or replace function public.stamp_order_status_times() returns trigger
  language plpgsql set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'accepted' and new.accepted_at is null then new.accepted_at := now(); end if;
    if new.status = 'ready' and new.ready_at is null then new.ready_at := now(); end if;
    if new.status = 'out_for_delivery' and new.picked_up_at is null then new.picked_up_at := now(); end if;
    if new.status = 'delivered' and new.delivered_at is null then new.delivered_at := now(); end if;
  end if;
  return new;
end; $$;

drop trigger if exists order_status_times on public.orders;
create trigger order_status_times
  before update on public.orders
  for each row execute function public.stamp_order_status_times();

-- A rider sees and works only orders assigned to them. The existing
-- "rider update assigned orders" policy (schema.sql) already covers this. When
-- the rider app ships it will read orders where rider_id = auth.uid().
