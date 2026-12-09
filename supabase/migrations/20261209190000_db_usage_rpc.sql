-- ============================================================================
-- Akshaya Centre: Read-only helper to report PostgreSQL database size in bytes
-- Run this SQL in Supabase Dashboard -> SQL Editor.
-- ============================================================================

create or replace function public.get_database_size_bytes()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select pg_database_size(current_database())::bigint;
$$;

revoke all on function public.get_database_size_bytes() from public;
grant execute on function public.get_database_size_bytes() to service_role;
