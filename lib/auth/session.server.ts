import "server-only";

import { createClient } from "@/lib/supabase/server";

export interface UserProfile {
  id: string;
  username: string;
  phone: string;
  fullName: string | null;
  role: "customer" | "admin";
  createdAt: string;
}

export function sanitizeNextPath(
  next: string | null | undefined,
  fallback: string
): string {
  if (!next) return fallback;
  const trimmed = next.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

/**
 * Verifies the authenticated user with Supabase Auth (getUser) and loads their profile.
 * Returns null if unauthenticated or if Supabase env vars are not yet configured.
 */
export async function getCurrentUserWithProfile(): Promise<UserProfile | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, username, phone, full_name, role, created_at")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return {
        id: user.id,
        username: String(user.user_metadata?.username ?? "user"),
        phone: String(user.user_metadata?.phone ?? ""),
        fullName: (user.user_metadata?.full_name as string | undefined) ?? null,
        role: "customer",
        createdAt: user.created_at,
      };
    }

    return {
      id: profile.id,
      username: profile.username,
      phone: profile.phone,
      fullName: profile.full_name,
      role: profile.role === "admin" ? "admin" : "customer",
      createdAt: profile.created_at,
    };
  } catch {
    return null;
  }
}
