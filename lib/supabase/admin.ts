import "server-only";

// Bypasses all security rules. Use only in trusted server-side code for admin tasks.

import { createClient } from "@supabase/supabase-js";
import { getPublicSupabaseEnv } from "@/lib/env";
import { getServiceRoleKey } from "@/lib/env.server";

export function createAdminClient() {
  const { supabaseUrl } = getPublicSupabaseEnv();
  const serviceRoleKey = getServiceRoleKey();

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
