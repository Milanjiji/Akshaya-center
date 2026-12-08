-- ============================================================================
-- Akshaya Centre: User Profiles & Role-Based Access Control
-- Run this SQL in the Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Profiles table linked 1:1 with auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (
    username = lower(username)
    and char_length(username) between 3 and 20
    and username ~ '^[a-z][a-z0-9_]*$'
  ),
  phone text unique not null check (
    phone ~ '^\+91[6-9][0-9]{9}$'
  ),
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Keep updated_at current on row updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- 3. Auto-create profile row when a new auth.users record is inserted.
--    SECURITY: Always forces role = 'customer' and ignores any role sent
--    in user_metadata so clients can never self-assign admin privileges.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, phone, full_name, role)
  values (
    new.id,
    lower(coalesce(new.raw_user_meta_data ->> 'username', '')),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    'customer'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 4. Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Logged-in users can read only their own profile row.
-- No INSERT / UPDATE / DELETE policies are granted to users;
-- writes happen via the trigger above or the trusted server-side admin client.
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- 5. Helper function for future RLS policies
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- ============================================================================
-- Manual Admin Promotion:
-- After signing up normally through /signup, run this in SQL Editor:
--
--   update public.profiles set role = 'admin' where phone = '+91XXXXXXXXXX';
-- ============================================================================
