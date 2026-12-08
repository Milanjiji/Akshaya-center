-- ============================================================================
-- Akshaya Centre: Add UPI Payment fields to center_settings
-- Run this SQL in Supabase Dashboard -> SQL Editor.
-- ============================================================================

alter table public.center_settings
  add column if not exists upi_id text not null default '',
  add column if not exists upi_payee_name text not null default '';
