-- ============================================================================
-- NASJ (نَسج.) Production Database & Storage Schema for Supabase
-- Includes:
--   1. Clean short links (https://nasj-seven.vercel.app/i/karim-nour-4821)
--   2. Permanent cloud storage for customer photos, custom MP3 audio & receipts
--   3. Receipt submission & 1-tap Telegram Admin Approval workflow (Zero-PII)
-- ============================================================================

-- 1. Payment Orders Table (Pending Review -> Telegram Admin Approved / Rejected)
-- Strictly locked down via RLS: ZERO direct anon/authenticated policies.
-- All order submissions & status polling run exclusively through the `order-review`
-- and `telegram-webhook` Edge Functions using service_role.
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

-- 2. Private Helper Schema (not exposed via PostgREST Data API)
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_order_approved(p_order_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.orders o
    where o.order_id = p_order_id
      and o.status = 'approved'
  );
$$;

revoke all on function private.is_order_approved(text) from public;
grant execute on function private.is_order_approved(text) to anon, authenticated;

-- 3. Published Invitations Table (only approved orders may publish or update)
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
  using (char_length(slug) >= 3);

create policy "Insert approved invitations"
  on public.invitations for insert
  to anon, authenticated
  with check (
    slug ~ '^[a-z0-9-]{3,64}$'
    and char_length(order_id) >= 5
    and plan in ('basic', 'vip')
    and config is not null
    and private.is_order_approved(order_id)
  );

create policy "Update approved invitations"
  on public.invitations for update
  to anon, authenticated
  using (
    char_length(order_id) >= 5
    and private.is_order_approved(order_id)
  )
  with check (
    slug ~ '^[a-z0-9-]{3,64}$'
    and char_length(order_id) >= 5
    and plan in ('basic', 'vip')
    and config is not null
    and private.is_order_approved(order_id)
  );

-- 4. Public Media Bucket for Customer Cover Photos, Custom Audio & Payment Receipts
insert into storage.buckets (id, name, public)
values ('nasj-media', 'nasj-media', true)
on conflict (id) do nothing;

create policy "Public read nasj-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'nasj-media');

create policy "Upload cover or audio to nasj-media"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'nasj-media'
    and (storage.foldername(name))[1] = any (array['covers'::text, 'audio'::text, 'receipts'::text])
  );

create policy "Upsert cover or audio in nasj-media"
  on storage.objects for update
  to anon, authenticated
  using (
    bucket_id = 'nasj-media'
    and (storage.foldername(name))[1] = any (array['covers'::text, 'audio'::text, 'receipts'::text])
  )
  with check (
    bucket_id = 'nasj-media'
    and (storage.foldername(name))[1] = any (array['covers'::text, 'audio'::text, 'receipts'::text])
  );
