-- ============================================================================
-- Akshaya Centre: Categories, Services, Service Documents, Applications & Storage
-- Run this SQL in Supabase Dashboard -> SQL Editor (AFTER 20261208141500_profiles.sql).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LAYER 1: categories
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_ml text not null default '',
  icon text not null default 'FileText',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- LAYER 2: services
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  slug text unique not null,
  name_en text not null,
  name_ml text not null default '',
  short_description_en text not null default '',
  short_description_ml text not null default '',
  full_description_en text not null default '',
  full_description_ml text not null default '',
  processing_time text not null default '3–5 working days',
  government_fee numeric(10,2) not null default 0,
  service_charge numeric(10,2) not null default 0,
  fee_note text not null default '',
  extra_fields jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  is_popular boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_category_active
  on public.services (category_id, is_active);

drop trigger if exists services_set_updated_at on public.services;
create trigger services_set_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- LAYER 3: service_documents
-- ----------------------------------------------------------------------------
create table if not exists public.service_documents (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  name_en text not null,
  name_ml text not null default '',
  description text not null default '',
  is_mandatory boolean not null default true,
  accepted_formats text[] not null default array['pdf','jpg','png'],
  max_size_mb int not null default 5,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_service_documents_service_id
  on public.service_documents (service_id);

drop trigger if exists service_documents_set_updated_at on public.service_documents;
create trigger service_documents_set_updated_at
  before update on public.service_documents
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- APPLICATIONS
-- ----------------------------------------------------------------------------
create sequence if not exists public.application_ref_seq start 1;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  reference_no text unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  service_name_snapshot text not null,
  fee_snapshot numeric(10,2) not null default 0,
  applicant_name text not null,
  applicant_phone text not null,
  field_values jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (
    status in (
      'draft',
      'submitted',
      'under_review',
      'documents_needed',
      'processing',
      'completed',
      'rejected'
    )
  ),
  note_to_applicant text not null default '',
  internal_note text not null default '',
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_applications_user_id on public.applications (user_id);
create index if not exists idx_applications_service_id on public.applications (service_id);
create index if not exists idx_applications_status on public.applications (status);

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

-- Generate AKS-YYYY-00001 reference number on insert
create or replace function public.set_application_reference_no()
returns trigger
language plpgsql
as $$
begin
  if new.reference_no is null or new.reference_no = '' then
    new.reference_no := 'AKS-' || to_char(now(), 'YYYY') || '-' ||
      lpad(nextval('public.application_ref_seq')::text, 5, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists applications_set_reference_no on public.applications;
create trigger applications_set_reference_no
  before insert on public.applications
  for each row execute function public.set_application_reference_no();

-- Enforce that non-admin customers can only transition their own application
-- from 'draft' to 'submitted', without altering any other fields or notes.
create or replace function public.enforce_customer_application_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if auth.uid() is null or old.user_id <> auth.uid() then
    raise exception 'Permission denied';
  end if;

  if old.status <> 'draft' or new.status <> 'submitted' then
    raise exception 'Customers can only submit a draft application';
  end if;

  if new.user_id <> old.user_id
    or new.service_id <> old.service_id
    or new.reference_no is distinct from old.reference_no
    or new.service_name_snapshot <> old.service_name_snapshot
    or new.fee_snapshot <> old.fee_snapshot
    or new.applicant_name <> old.applicant_name
    or new.applicant_phone <> old.applicant_phone
    or new.field_values is distinct from old.field_values
    or new.note_to_applicant is distinct from old.note_to_applicant
    or new.internal_note is distinct from old.internal_note
  then
    raise exception 'Customers cannot modify protected application fields';
  end if;

  return new;
end;
$$;

drop trigger if exists applications_enforce_customer_update on public.applications;
create trigger applications_enforce_customer_update
  before update on public.applications
  for each row execute function public.enforce_customer_application_update();

-- Application documents
create table if not exists public.application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  service_document_id uuid references public.service_documents(id) on delete set null,
  document_name_snapshot text not null,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes int not null,
  uploaded_at timestamptz not null default now()
);

create index if not exists idx_application_documents_app_id
  on public.application_documents (application_id);
create index if not exists idx_application_documents_srv_doc_id
  on public.application_documents (service_document_id);

-- Application status history
create table if not exists public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  status text not null,
  note text not null default '',
  changed_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);

create index if not exists idx_application_status_history_app_id
  on public.application_status_history (application_id);

-- Automatically set submitted_at and log status_history when status changes
create or replace function public.handle_application_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  entry_note text;
begin
  if new.status = 'submitted' and new.submitted_at is null then
    new.submitted_at := now();
  end if;

  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status = 'submitted' and coalesce(new.note_to_applicant, '') = '' then
      entry_note := 'Application submitted online.';
    else
      entry_note := coalesce(nullif(trim(new.note_to_applicant), ''), 'Status updated to ' || new.status);
    end if;

    insert into public.application_status_history (application_id, status, note, changed_by)
    values (new.id, new.status, entry_note, auth.uid());
  end if;

  return new;
end;
$$;

drop trigger if exists applications_status_change on public.applications;
create trigger applications_status_change
  before update on public.applications
  for each row execute function public.handle_application_status_change();

-- ----------------------------------------------------------------------------
-- CUSTOMER SAFE VIEW (excludes internal_note)
-- Customers must query my_applications so internal_note is never exposed.
-- ----------------------------------------------------------------------------
create or replace view public.my_applications
with (security_invoker = true) as
select
  id,
  reference_no,
  user_id,
  service_id,
  service_name_snapshot,
  fee_snapshot,
  applicant_name,
  applicant_phone,
  field_values,
  status,
  note_to_applicant,
  submitted_at,
  created_at,
  updated_at
from public.applications
where user_id = auth.uid();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.service_documents enable row level security;
alter table public.applications enable row level security;
alter table public.application_documents enable row level security;
alter table public.application_status_history enable row level security;

-- categories
drop policy if exists "Public read active categories" on public.categories;
create policy "Public read active categories"
  on public.categories for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Admin full access categories" on public.categories;
create policy "Admin full access categories"
  on public.categories for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- services
drop policy if exists "Public read active services" on public.services;
create policy "Public read active services"
  on public.services for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Admin full access services" on public.services;
create policy "Admin full access services"
  on public.services for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- service_documents
drop policy if exists "Public read active service documents" on public.service_documents;
create policy "Public read active service documents"
  on public.service_documents for select to anon, authenticated
  using (
    exists (
      select 1 from public.services s
      where s.id = service_id and s.is_active = true
    )
  );

drop policy if exists "Admin full access service documents" on public.service_documents;
create policy "Admin full access service documents"
  on public.service_documents for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- applications
drop policy if exists "Customers read own applications" on public.applications;
create policy "Customers read own applications"
  on public.applications for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Customers insert own draft applications" on public.applications;
create policy "Customers insert own draft applications"
  on public.applications for insert to authenticated
  with check (user_id = auth.uid() and status = 'draft');

drop policy if exists "Customers submit own draft applications" on public.applications;
create policy "Customers submit own draft applications"
  on public.applications for update to authenticated
  using (user_id = auth.uid() and status = 'draft')
  with check (user_id = auth.uid() and status = 'submitted');

drop policy if exists "Admins read all applications" on public.applications;
create policy "Admins read all applications"
  on public.applications for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins update all applications" on public.applications;
create policy "Admins update all applications"
  on public.applications for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- application_documents
drop policy if exists "Customers read own application documents" on public.application_documents;
create policy "Customers read own application documents"
  on public.application_documents for select to authenticated
  using (
    exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Customers insert own draft application documents" on public.application_documents;
create policy "Customers insert own draft application documents"
  on public.application_documents for insert to authenticated
  with check (
    exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid() and a.status = 'draft'
    )
  );

drop policy if exists "Admins read all application documents" on public.application_documents;
create policy "Admins read all application documents"
  on public.application_documents for select to authenticated
  using (public.is_admin());

-- application_status_history
drop policy if exists "Customers read own application history" on public.application_status_history;
create policy "Customers read own application history"
  on public.application_status_history for select to authenticated
  using (
    exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Admins full access application history" on public.application_status_history;
create policy "Admins full access application history"
  on public.application_status_history for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- PRIVATE STORAGE BUCKET: application-documents
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'application-documents',
  'application-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Customers upload own application documents" on storage.objects;
create policy "Customers upload own application documents"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'application-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Customers read own application documents storage" on storage.objects;
create policy "Customers read own application documents storage"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'application-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Admins read all application documents storage" on storage.objects;
create policy "Admins read all application documents storage"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'application-documents'
    and public.is_admin()
  );
