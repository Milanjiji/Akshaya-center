-- ============================================================================
-- Gov response files: admin can attach any-type files while updating an
-- application's status (any status, incl. no status change). Files are shown
-- to the applicant inside the Status Timeline entry they were sent with.
-- Run this in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Distinguish citizen-submitted docs from centre (govt response) files,
--    and link centre files to the timeline entry they were sent with.
alter table public.application_documents
  add column if not exists source text not null default 'customer';

alter table public.application_documents
  drop constraint if exists application_documents_source_check;

alter table public.application_documents
  add constraint application_documents_source_check
  check (source in ('customer', 'admin'));

alter table public.application_documents
  add column if not exists status_history_id uuid
    references public.application_status_history(id) on delete set null;

create index if not exists idx_application_documents_history_id
  on public.application_documents (status_history_id);

-- 2. Bucket: any file type allowed (10 MB per-file limit stays). Still private.
update storage.buckets
set allowed_mime_types = null,
    file_size_limit = 10485760
where id = 'application-documents';

-- 3. Customers may only insert their own ('customer') documents; admins insert
--    only 'admin' (centre) documents. Existing read policies already allow the
--    owner to read both sources, so citizens can view centre files.
drop policy if exists "Customers insert own draft application documents" on public.application_documents;
create policy "Customers insert own draft application documents"
  on public.application_documents for insert to authenticated
  with check (
    source = 'customer'
    and exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.user_id = auth.uid()
        and a.status in ('draft', 'submitted', 'under_review', 'documents_needed', 'processing')
    )
  );

drop policy if exists "Admins insert centre response documents" on public.application_documents;
create policy "Admins insert centre response documents"
  on public.application_documents for insert to authenticated
  with check (
    public.is_admin()
    and source = 'admin'
    and status_history_id is not null
  );

-- Customers must never delete/replace a centre file.
drop policy if exists "Customers delete own editable application documents" on public.application_documents;
create policy "Customers delete own editable application documents"
  on public.application_documents for delete to authenticated
  using (
    source = 'customer'
    and exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.user_id = auth.uid()
        and a.status in ('draft', 'submitted', 'under_review', 'documents_needed', 'processing')
    )
  );

-- 4. Storage: admins may upload only into the responses/ prefix of an
--    application belonging to the folder owner.
drop policy if exists "Admins upload centre response documents" on storage.objects;
create policy "Admins upload centre response documents"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'application-documents'
    and public.is_admin()
    and (storage.foldername(name))[3] = 'responses'
    and exists (
      select 1 from public.applications a
      where a.id::text = (storage.foldername(name))[2]
        and a.user_id::text = (storage.foldername(name))[1]
    )
  );
