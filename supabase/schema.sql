-- ============================================================================
-- NASJ (نَسج.) Production Database & Storage Schema for Supabase
-- Includes:
--   1. Clean short links (https://nasj.eg/?i=karim-nour-4821)
--   2. Permanent cloud storage for customer photos, custom MP3 audio & receipts
--   3. Persistent order & automatic Fawaterk webhook payment verification
-- ============================================================================

-- 1. Published Invitations Table
create table if not exists public.invitations (
  slug text primary key,
  order_id text not null,
  plan text not null check (plan in ('basic', 'vip')),
  occasion text not null,
  config jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_invitations_order_id on public.invitations (order_id);

alter table public.invitations enable row level security;

create policy "Public read published invitations"
  on public.invitations for select
  to anon, authenticated
  using (true);

create policy "Allow insert published invitations"
  on public.invitations for insert
  to anon, authenticated
  with check (true);

create policy "Allow update published invitations"
  on public.invitations for update
  to anon, authenticated
  using (true)
  with check (true);

-- 2. Payment Orders Table (Fawaterk automatic webhook + direct transfer records)
create table if not exists public.orders (
  order_id text primary key,
  method text not null check (method in ('fawaterk', 'instapay', 'vodafone_cash', 'apple_pay', 'card')),
  amount_egp integer not null check (amount_egp in (499, 899)),
  plan_id text not null check (plan_id in ('basic', 'vip')),
  customer_name text not null,
  customer_contact text not null,
  transaction_ref text not null,
  has_receipt_image boolean not null default false,
  receipt_url text,
  gateway_tx_id text,
  payment_provider text not null default 'direct_transfer',
  fawaterk_invoice_id text,
  fawaterk_invoice_key text,
  payment_method_detail text,
  status text not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_fawaterk_invoice_id
  on public.orders (fawaterk_invoice_id)
  where fawaterk_invoice_id is not null;

alter table public.orders enable row level security;

-- Anon clients can record pending/direct-transfer submissions, never self-mark gateway 'paid'
-- Public SELECT is intentionally omitted to protect customer PII; Edge Function checks status securely.
create policy "Allow order submission"
  on public.orders for insert
  to anon, authenticated
  with check (
    status in ('pending', 'verified')
    and length(trim(order_id)) >= 6
    and amount_egp in (499, 899)
  );

-- 3. Public Media Bucket for Customer Cover Photos, Custom Audio & Receipts
insert into storage.buckets (id, name, public)
values ('nasj-media', 'nasj-media', true)
on conflict (id) do nothing;

create policy "Public read nasj-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'nasj-media');

create policy "Allow upload to nasj-media"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'nasj-media');

create policy "Allow upsert in nasj-media"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'nasj-media')
  with check (bucket_id = 'nasj-media');
