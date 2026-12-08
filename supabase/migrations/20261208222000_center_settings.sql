-- ============================================================================
-- Akshaya Centre: Center Settings (Single-Row Site Configuration)
-- Run this SQL in Supabase Dashboard -> SQL Editor.
-- ============================================================================

create table if not exists public.center_settings (
  id int primary key default 1 check (id = 1),
  centre_name text not null default 'Akshaya Center',
  centre_subtitle text not null default 'Nallumukk',
  location text not null default 'Nallumukk',
  address text not null default '',
  landmark text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  map_url text not null default '',
  map_embed_url text not null default '',
  hours_display text not null default 'Mon–Sat, 9:00 AM – 5:00 PM',
  years_serving text not null default '5',
  customers_helped text not null default '5,000',
  services_count text not null default '100',
  google_rating text not null default '4.9',
  google_reviews_url text not null default 'https://www.google.com/maps',
  updated_at timestamptz not null default now()
);

drop trigger if exists center_settings_set_updated_at on public.center_settings;
create trigger center_settings_set_updated_at
  before update on public.center_settings
  for each row execute function public.set_updated_at();

alter table public.center_settings enable row level security;

drop policy if exists "Public read center settings" on public.center_settings;
create policy "Public read center settings"
  on public.center_settings for select to anon, authenticated
  using (true);

drop policy if exists "Admin update center settings" on public.center_settings;
create policy "Admin update center settings"
  on public.center_settings for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.center_settings (id)
values (1)
on conflict (id) do nothing;
