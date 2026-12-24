-- ============================================================================
-- NASJ (نَسج.) Production Database & Storage Schema for Supabase
-- Includes:
--   1. Clean short links (https://nasj-seven.vercel.app/?i=karim-nour-4821)
--   2. Permanent cloud storage for customer photos, custom MP3 audio & receipts
--   3. Receipt submission & 1-tap Telegram Admin Approval workflow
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

-- 2. Payment Orders Table (Pending Review -> Telegram Admin Approved / Rejected)
create table if not exists public.orders (
  order_id text primary key,
  method text not null check (method in ('instapay', 'vodafone_cash', 'fawaterk', 'apple_pay', 'card')),
  amount_egp integer not null check (amount_egp in (499, 899)),
  plan_id text not null check (plan_id in ('basic', 'vip')),
  customer_name text not null,
  customer_contact text not null,
  transaction_ref text not null,
  has_receipt_image boolean not null default true,
  receipt_url text,
  payment_provider text not null default 'telegram_review',
  telegram_message_id bigint,
  review_note text,
  status text not null default 'pending_review',
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

-- Anon clients can never self-approve or read other customers' PII.
-- All status checks and admin approvals go through Supabase Edge Functions (service_role).
create policy "Allow order submission"
  on public.orders for insert
  to anon, authenticated
  with check (
    status = 'pending_review'
    and length(trim(order_id)) >= 6
    and amount_egp in (499, 899)
  );

-- 3. Public Media Bucket for Customer Cover Photos, Custom Audio & Payment Receipts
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
