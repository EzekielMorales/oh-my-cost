-- Oh My Cost — Phase 2 Database Schema
-- Run this script once in Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

create table if not exists public.my_accounts (
  id uuid primary key default gen_random_uuid(),
  label text not null default 'บัญชีหลัก',
  account_name text not null,
  account_suffix text,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  tx_date date,
  tx_time text,
  amount numeric(12, 2) not null default 0,
  transaction_type text not null check (transaction_type in ('deposit_to_me', 'friend_expense')),
  category text not null default 'อื่นๆ',
  sender_name text,
  sender_bank text,
  receiver_name text,
  receiver_account text,
  receiver_bank text,
  memo text,
  caption text,
  confidence_note text,
  matched_by text,
  slip_image_path text,
  slip_image_url text,
  source text not null default 'web'
);

create index if not exists transactions_created_at_idx
  on public.transactions (created_at desc);

create index if not exists transactions_type_idx
  on public.transactions (transaction_type);

-- Grant server-side service_role access (needed when "Grant API access to new tables automatically" was off)
grant usage on schema public to service_role;
grant all privileges on table public.my_accounts to service_role;
grant all privileges on table public.transactions to service_role;

-- Optional seed: insert your default account if empty
insert into public.my_accounts (label, account_name, account_suffix)
select 'บัญชีหลัก', 'สุภษิต มีเดชา', '6912'
where not exists (select 1 from public.my_accounts);
