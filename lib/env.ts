const URL_PLACEHOLDER = "your-project-url-here";
const ANON_PLACEHOLDER = "your-publishable-or-anon-key-here";

function assertPublicEnv(value: string | undefined, name: string, placeholder: string): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === placeholder) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env.local and add your Supabase keys.`
    );
  }
  return trimmed;
}

export function getPublicSupabaseEnv(): {
  supabaseUrl: string;
  supabaseAnonKey: string;
} {
  const supabaseUrl = assertPublicEnv(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    "NEXT_PUBLIC_SUPABASE_URL",
    URL_PLACEHOLDER
  );
  const supabaseAnonKey = assertPublicEnv(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    ANON_PLACEHOLDER
  );

  return { supabaseUrl, supabaseAnonKey };
}
