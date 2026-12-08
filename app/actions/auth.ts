"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { phoneToAuthEmail } from "@/lib/auth/email.server";
import { sanitizeNextPath } from "@/lib/auth/session.server";
import { validateLogin, validateSignup } from "@/lib/auth/validation";

export interface AuthActionState {
  formError?: string;
  fieldErrors?: Record<string, string>;
}

export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    username: String(formData.get("username") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
  };
  const nextRaw = String(formData.get("next") ?? "");

  const parsed = validateSignup(raw);
  if (!parsed.ok || !parsed.data) {
    return { fieldErrors: parsed.fieldErrors };
  }

  const { username, phone, password, fullName } = parsed.data;
  const email = phoneToAuthEmail(phone);

  try {
    const admin = createAdminClient();

    // Check username and phone uniqueness before creating auth user
    const [{ data: existingUsername }, { data: existingPhone }] =
      await Promise.all([
        admin
          .from("profiles")
          .select("id")
          .eq("username", username)
          .maybeSingle(),
        admin.from("profiles").select("id").eq("phone", phone).maybeSingle(),
      ]);

    const fieldErrors: Record<string, string> = {};
    if (existingUsername) {
      fieldErrors.username = "This username is already taken.";
    }
    if (existingPhone) {
      fieldErrors.phone =
        "This phone number is already registered. Please log in.";
    }
    if (Object.keys(fieldErrors).length > 0) {
      return { fieldErrors };
    }

    const { error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        username,
        phone,
        full_name: fullName || null,
      },
    });

    if (createError) {
      const msg = createError.message.toLowerCase();
      if (msg.includes("already") || msg.includes("duplicate") || msg.includes("unique")) {
        return {
          fieldErrors: {
            phone: "This phone number is already registered. Please log in.",
          },
        };
      }
      console.error("[signupAction] createUser failed:", createError.code ?? "unknown");
      return {
        formError: "Could not create your account right now. Please try again.",
      };
    }

    const supabase = await createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      console.error("[signupAction] signInWithPassword failed:", signInError.code ?? "unknown");
      return {
        formError: "Account created, but automatic sign-in failed. Please log in.",
      };
    }
  } catch (err) {
    console.error(
      "[signupAction] unexpected error:",
      err instanceof Error ? err.message : "unknown"
    );
    return {
      formError: "Something went wrong. Please try again.",
    };
  }

  redirect(sanitizeNextPath(nextRaw, "/account"));
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const nextRaw = String(formData.get("next") ?? "");

  const parsed = validateLogin(raw);
  if (!parsed.ok || !parsed.data) {
    return { fieldErrors: parsed.fieldErrors };
  }

  const { phone, password } = parsed.data;
  const email = phoneToAuthEmail(phone);
  let targetPath = "/account";

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return {
        formError: "Phone number or password is incorrect.",
      };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();

    const defaultDest = profile?.role === "admin" ? "/admin" : "/account";
    targetPath = sanitizeNextPath(nextRaw, defaultDest);
  } catch (err) {
    console.error(
      "[loginAction] unexpected error:",
      err instanceof Error ? err.message : "unknown"
    );
    return {
      formError: "Phone number or password is incorrect.",
    };
  }

  redirect(targetPath);
}

export async function logoutAction(): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch (err) {
    console.error(
      "[logoutAction] error:",
      err instanceof Error ? err.message : "unknown"
    );
  }
  redirect("/");
}
