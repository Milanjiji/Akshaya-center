import "server-only";

const SERVICE_ROLE_PLACEHOLDER = "your-secret-or-service-role-key-here";

export function getServiceRoleKey(): string {
  const value = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!value || value === SERVICE_ROLE_PLACEHOLDER) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY. Copy .env.example to .env.local and add your Supabase keys."
    );
  }
  return value;
}
