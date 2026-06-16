-- 9TO9 Shawarma: payments.
-- Run after 0006. Adds the payments table (one record per attempt), proof
-- storage, shop mobile-money numbers, RLS, and realtime.

-- ---------------------------------------------------------------------------
-- 1. Payments
-- ---------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  method text not null check (method in ('airtel','mtn','cod')),
  amount numeric(10,2) not null,
  status text not null default 'pending'
    check (status in ('pending','submitted','verified','failed','refunded')),
  provider text not null default 'manual',
  provider_ref text,
  reference text,
  proof_url text,
  verified_by uuid references public.users(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.payments enable row level security;
create index if not exists payments_order_idx on public.payments(order_id);

-- Customer can create and update the payment for their own order (upload proof,
-- add a reference). Staff read all and verify.
create policy "create payment for own order" on public.payments
  for insert with check (exists (
    select 1 from public.orders o where o.id = order_id
      and (o.customer_id is null or o.customer_id = auth.uid())
  ));
create policy "read own or staff payments" on public.payments
  for select using (
    public.is_staff() or exists (
      select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()
    )
  );
create policy "customer updates own payment" on public.payments
  for update using (exists (
    select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()
  ));
create policy "staff verify payments" on public.payments
  for update using (public.is_staff());

-- ---------------------------------------------------------------------------
-- 2. Shop mobile-money numbers (where customers send manual payments)
-- ---------------------------------------------------------------------------
alter table public.shops add column if not exists airtel_number text;
alter table public.shops add column if not exists mtn_number text;
update public.shops set airtel_number = '+260978884148', mtn_number = '+260978884148'
  where airtel_number is null;

-- ---------------------------------------------------------------------------
-- 3. Private storage bucket for payment proofs
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

create policy "authenticated upload proof" on storage.objects
  for insert with check (bucket_id = 'payment-proofs' and auth.uid() is not null);
create policy "owner or staff read proof" on storage.objects
  for select using (bucket_id = 'payment-proofs' and (owner = auth.uid() or public.is_staff()));

-- ---------------------------------------------------------------------------
-- 4. Realtime so staff see new payments and customers see verification
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.payments;
