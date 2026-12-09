"use server";

import { revalidatePath } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { phoneToAuthEmail } from "@/lib/auth/email.server";
import { normalizeIndianPhone } from "@/lib/auth/phone";
import { validateUsername } from "@/lib/auth/validation";
import { getPublicSupabaseEnv } from "@/lib/env";

async function requireAdmin() {
  const profile = await getCurrentUserWithProfile();
  if (!profile || profile.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return profile;
}

async function verifyCurrentAdminPassword(
  password: string
): Promise<{ ok: boolean; error?: string }> {
  if (!password) {
    return { ok: false, error: "Please enter your current admin password." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { ok: false, error: "Could not verify your admin session." };
  }

  const { supabaseUrl, supabaseAnonKey } = getPublicSupabaseEnv();
  const verifier = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );

  const { error } = await verifier.auth.signInWithPassword({
    email: user.email,
    password,
  });

  if (error) {
    return { ok: false, error: "Incorrect admin password." };
  }

  return { ok: true };
}

function invalidateUsersCache(userId?: string) {
  revalidatePath("/admin/users");
  if (userId) revalidatePath(`/admin/users/${userId}`);
  revalidatePath("/admin");
}

export async function createAdminUserAction(input: {
  fullName: string;
  username: string;
  phone: string;
  password: string;
  role: "customer" | "admin";
  adminPassword?: string;
}): Promise<{ ok: boolean; userId?: string; error?: string }> {
  try {
    await requireAdmin();

    const username = input.username.trim().toLowerCase();
    const usernameErr = validateUsername(username);
    if (usernameErr) return { ok: false, error: usernameErr };

    const phoneRes = normalizeIndianPhone(input.phone);
    if (!phoneRes.ok) return { ok: false, error: phoneRes.error };

    if (!input.password || input.password.length < 8) {
      return { ok: false, error: "Password must be at least 8 characters." };
    }

    if (input.role === "admin") {
      const pwCheck = await verifyCurrentAdminPassword(
        input.adminPassword ?? ""
      );
      if (!pwCheck.ok) return { ok: false, error: pwCheck.error };
    }

    const admin = createAdminClient();
    const fullName = input.fullName.trim() || username;

    const { data: existingUsername } = await admin
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();
    if (existingUsername) {
      return { ok: false, error: "That username is already taken." };
    }

    const { data: existingPhone } = await admin
      .from("profiles")
      .select("id")
      .eq("phone", phoneRes.phone)
      .maybeSingle();
    if (existingPhone) {
      return { ok: false, error: "That phone number is already registered." };
    }

    const { data: created, error: createErr } =
      await admin.auth.admin.createUser({
        email: phoneToAuthEmail(phoneRes.phone),
        password: input.password,
        email_confirm: true,
        user_metadata: {
          username,
          phone: phoneRes.phone,
          full_name: fullName,
        },
      });

    if (createErr || !created.user) {
      return {
        ok: false,
        error: createErr?.message ?? "Could not create user account.",
      };
    }

    if (input.role === "admin") {
      await admin
        .from("profiles")
        .update({ role: "admin" })
        .eq("id", created.user.id);
    }

    invalidateUsersCache(created.user.id);
    return { ok: true, userId: created.user.id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to create user.",
    };
  }
}

export async function updateUserProfileAction(input: {
  userId: string;
  fullName: string;
  username: string;
  phone: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();

    const fullName = input.fullName.trim();
    if (!fullName) {
      return { ok: false, error: "Full name is required." };
    }

    const username = input.username.trim().toLowerCase();
    const usernameErr = validateUsername(username);
    if (usernameErr) return { ok: false, error: usernameErr };

    const phoneRes = normalizeIndianPhone(input.phone);
    if (!phoneRes.ok) return { ok: false, error: phoneRes.error };

    const admin = createAdminClient();

    const { data: conflictUsername } = await admin
      .from("profiles")
      .select("id")
      .eq("username", username)
      .neq("id", input.userId)
      .maybeSingle();
    if (conflictUsername) {
      return { ok: false, error: "That username is already in use." };
    }

    const { data: conflictPhone } = await admin
      .from("profiles")
      .select("id")
      .eq("phone", phoneRes.phone)
      .neq("id", input.userId)
      .maybeSingle();
    if (conflictPhone) {
      return { ok: false, error: "That phone number is already in use." };
    }

    const { error: authErr } = await admin.auth.admin.updateUserById(
      input.userId,
      {
        email: phoneToAuthEmail(phoneRes.phone),
        email_confirm: true,
        user_metadata: {
          username,
          phone: phoneRes.phone,
          full_name: fullName,
        },
      }
    );

    if (authErr) {
      return { ok: false, error: authErr.message };
    }

    const { error: profErr } = await admin
      .from("profiles")
      .update({
        full_name: fullName,
        username,
        phone: phoneRes.phone,
      })
      .eq("id", input.userId);

    if (profErr) {
      return { ok: false, error: profErr.message };
    }

    invalidateUsersCache(input.userId);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update user.",
    };
  }
}

export async function changeUserRoleAction(input: {
  userId: string;
  newRole: "customer" | "admin";
  adminPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const currentAdmin = await requireAdmin();

    if (input.userId === currentAdmin.id && input.newRole !== "admin") {
      return {
        ok: false,
        error: "You cannot remove admin access from your own account.",
      };
    }

    const pwCheck = await verifyCurrentAdminPassword(input.adminPassword);
    if (!pwCheck.ok) {
      return { ok: false, error: pwCheck.error };
    }

    const admin = createAdminClient();
    const { error } = await admin
      .from("profiles")
      .update({ role: input.newRole })
      .eq("id", input.userId);

    if (error) {
      return { ok: false, error: error.message };
    }

    invalidateUsersCache(input.userId);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to change role.",
    };
  }
}

export async function resetUserPasswordAction(input: {
  userId: string;
  newPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();

    if (!input.newPassword || input.newPassword.length < 8) {
      return {
        ok: false,
        error: "New password must be at least 8 characters.",
      };
    }

    const admin = createAdminClient();
    const { error } = await admin.auth.admin.updateUserById(input.userId, {
      password: input.newPassword,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update password.",
    };
  }
}

export async function deleteUserAction(input: {
  userId: string;
  adminPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const currentAdmin = await requireAdmin();

    if (input.userId === currentAdmin.id) {
      return {
        ok: false,
        error: "You cannot delete your own logged-in admin account.",
      };
    }

    const pwCheck = await verifyCurrentAdminPassword(input.adminPassword);
    if (!pwCheck.ok) {
      return { ok: false, error: pwCheck.error };
    }

    const admin = createAdminClient();

    // Clean up all uploaded documents for this user's applications from storage
    const { data: userApps } = await admin
      .from("applications")
      .select("id")
      .eq("user_id", input.userId);

    const appIds = (userApps ?? []).map((a) => String(a.id));
    if (appIds.length > 0) {
      const { data: docs } = await admin
        .from("application_documents")
        .select("storage_path")
        .in("application_id", appIds);

      const paths = (docs ?? [])
        .map((d) => String(d.storage_path || ""))
        .filter(Boolean);

      if (paths.length > 0) {
        await admin.storage.from("application-documents").remove(paths);
      }
    }

    const { error } = await admin.auth.admin.deleteUser(input.userId);
    if (error) {
      return { ok: false, error: error.message };
    }

    invalidateUsersCache();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete user.",
    };
  }
}
