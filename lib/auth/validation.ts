import { normalizeIndianPhone } from "./phone";

export const USERNAME_REGEX = /^[a-z][a-z0-9_]{2,19}$/;

export interface SignupInput {
  username: string;
  phone: string;
  password: string;
  confirmPassword: string;
  fullName?: string;
}

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  fieldErrors: Record<string, string>;
}

export function validateUsername(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  if (!value) return "Username is required.";
  if (value.length < 3 || value.length > 20) {
    return "Username must be 3–20 characters.";
  }
  if (!USERNAME_REGEX.test(value)) {
    return "Use lowercase letters, numbers, and underscore only, starting with a letter.";
  }
  return null;
}

export function validateSignup(
  input: SignupInput
): ValidationResult<{
  username: string;
  phone: string;
  password: string;
  fullName: string;
}> {
  const fieldErrors: Record<string, string> = {};

  const username = input.username.trim().toLowerCase();
  const usernameErr = validateUsername(username);
  if (usernameErr) fieldErrors.username = usernameErr;

  const phoneRes = normalizeIndianPhone(input.phone);
  if (!phoneRes.ok) fieldErrors.phone = phoneRes.error;

  if (!input.password || input.password.length < 8) {
    fieldErrors.password = "Password must be at least 8 characters.";
  }

  if (input.confirmPassword !== input.password) {
    fieldErrors.confirmPassword = "Passwords do not match.";
  }

  if (Object.keys(fieldErrors).length > 0 || !phoneRes.ok) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    fieldErrors: {},
    data: {
      username,
      phone: phoneRes.phone,
      password: input.password,
      fullName: (input.fullName ?? "").trim(),
    },
  };
}

export function validateLogin(input: {
  phone: string;
  password: string;
}): ValidationResult<{ phone: string; password: string }> {
  const fieldErrors: Record<string, string> = {};

  const phoneRes = normalizeIndianPhone(input.phone);
  if (!phoneRes.ok) fieldErrors.phone = phoneRes.error;

  if (!input.password) {
    fieldErrors.password = "Password is required.";
  }

  if (Object.keys(fieldErrors).length > 0 || !phoneRes.ok) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    fieldErrors: {},
    data: {
      phone: phoneRes.phone,
      password: input.password,
    },
  };
}
