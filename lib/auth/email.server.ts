import "server-only";

/**
 * Internal placeholder email domain for Supabase password accounts.
 * Replace with a domain you own (e.g. "users.mydomain.in").
 * Never shown to users, never emailed, and never logged.
 */
export const AUTH_EMAIL_DOMAIN = "users.akshaya.in";

/**
 * Converts a normalized +91XXXXXXXXXX phone into an internal Supabase auth email.
 * Isolated here so we can swap to native phone auth later without touching UI/actions.
 */
export function phoneToAuthEmail(normalizedPhone: string): string {
  const digitsWithCountry = normalizedPhone.replace(/^\+/, "");
  return `${digitsWithCountry}@${AUTH_EMAIL_DOMAIN}`;
}
