/**
 * Indian mobile number normalization & masking helpers.
 * Safe for both client and server use.
 */

export type PhoneNormalizeResult =
  | { ok: true; phone: string; digits: string }
  | { ok: false; error: string };

export function normalizeIndianPhone(raw: string): PhoneNormalizeResult {
  let cleaned = raw.replace(/[\s\-()]/g, "");

  if (cleaned.startsWith("+91")) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith("91") && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith("0") && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }

  if (!/^[6-9][0-9]{9}$/.test(cleaned)) {
    return {
      ok: false,
      error: "Enter a valid 10-digit Indian mobile number starting with 6–9.",
    };
  }

  return {
    ok: true,
    phone: `+91${cleaned}`,
    digits: cleaned,
  };
}

export function maskIndianPhone(phone: string): string {
  const digits = phone.replace(/^\+91/, "");
  if (digits.length !== 10) return phone;
  return `+91 ${digits.slice(0, 2)}•••••${digits.slice(7)}`;
}
