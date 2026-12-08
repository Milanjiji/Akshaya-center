import { createClient } from "@supabase/supabase-js";
import { getPublicSupabaseEnv } from "@/lib/env";

/**
 * Stateless anon Supabase client (no cookies) for public cached reads.
 * RLS restricts this client strictly to active categories, active services, and their documents.
 */
export function createPublicAnonClient() {
  const { supabaseUrl, supabaseAnonKey } = getPublicSupabaseEnv();
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
