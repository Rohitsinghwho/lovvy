-- Lovvy initial schema: profiles + cards, with Row Level Security.
-- Run this in the Supabase SQL Editor (or via the Supabase CLI).
-- RLS rules (PLAN.md §6):
--   * owners manage only their own rows
--   * published cards are publicly readable (by slug) — drafts are not

-- =========================================================================
-- PROFILES
-- =========================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A user can read and update only their own profile.
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- Create a profile automatically whenever a new auth user signs up.
-- security definer so it can insert despite RLS; search_path pinned for safety.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================================
-- CARDS
-- =========================================================================
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  slug text unique,
  template_id text not null,
  config jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cards_owner_id_idx on public.cards (owner_id);
create index if not exists cards_slug_idx on public.cards (slug);

alter table public.cards enable row level security;

-- Owners can do everything with their own cards.
create policy "cards_owner_all"
  on public.cards for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Anyone (including anonymous visitors) can READ a published card.
-- This is what powers the public /c/[slug] page. Drafts stay private.
create policy "cards_public_read_published"
  on public.cards for select
  using (status = 'published');

-- Keep updated_at current on every update.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists cards_set_updated_at on public.cards;
create trigger cards_set_updated_at
  before update on public.cards
  for each row execute function public.set_updated_at();
