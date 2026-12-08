-- ============================================================================
-- Allow customers to edit & resubmit applications anytime until 'completed' or 'rejected'.
-- Also bumps submitted_at on resubmission so it appears first in Admin lists.
-- Run this in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Update customer UPDATE policy on applications
drop policy if exists "Customers submit own draft applications" on public.applications;
create policy "Customers submit own draft applications"
  on public.applications for update to authenticated
  using (
    user_id = auth.uid()
    and status in ('draft', 'submitted', 'under_review', 'documents_needed', 'processing')
  )
  with check (user_id = auth.uid() and status = 'submitted');

-- 2. Update customer update guard trigger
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

  if old.status in ('completed', 'rejected') or new.status <> 'submitted' then
    raise exception 'Completed or rejected applications cannot be edited';
  end if;

  if new.user_id <> old.user_id
    or new.service_id <> old.service_id
    or new.reference_no is distinct from old.reference_no
    or new.service_name_snapshot <> old.service_name_snapshot
    or new.fee_snapshot <> old.fee_snapshot
    or new.note_to_applicant is distinct from old.note_to_applicant
    or new.internal_note is distinct from old.internal_note
  then
    raise exception 'Customers cannot modify protected application fields';
  end if;

  if old.status = 'draft' and (
    new.applicant_name <> old.applicant_name
    or new.applicant_phone <> old.applicant_phone
    or new.field_values is distinct from old.field_values
  ) then
    raise exception 'Cannot modify draft fields directly during submission';
  end if;

  return new;
end;
$$;

-- 3. Bump submitted_at on every submission / customer resubmission
create or replace function public.handle_application_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  entry_note text;
begin
  if tg_op = 'UPDATE' and new.status = 'submitted' and not public.is_admin() then
    new.submitted_at := now();
    if old.status = 'draft' then
      entry_note := 'Application submitted online.';
    else
      entry_note := 'Application updated and resubmitted by applicant.';
    end if;

    insert into public.application_status_history (application_id, status, note, changed_by)
    values (new.id, new.status, entry_note, auth.uid());
    return new;
  end if;

  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status = 'submitted' and new.submitted_at is null then
      new.submitted_at := now();
    end if;

    entry_note := coalesce(nullif(trim(new.note_to_applicant), ''), 'Status updated to ' || new.status);

    insert into public.application_status_history (application_id, status, note, changed_by)
    values (new.id, new.status, entry_note, auth.uid());
  end if;

  return new;
end;
$$;

-- 4. Allow customers to insert/delete application_documents while application is editable
drop policy if exists "Customers insert own draft application documents" on public.application_documents;
create policy "Customers insert own draft application documents"
  on public.application_documents for insert to authenticated
  with check (
    exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.user_id = auth.uid()
        and a.status in ('draft', 'submitted', 'under_review', 'documents_needed', 'processing')
    )
  );

drop policy if exists "Customers delete own editable application documents" on public.application_documents;
create policy "Customers delete own editable application documents"
  on public.application_documents for delete to authenticated
  using (
    exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.user_id = auth.uid()
        and a.status in ('draft', 'submitted', 'under_review', 'documents_needed', 'processing')
    )
  );
