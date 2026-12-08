// TODO: Delete this temporary /dev/supabase-check route before production launch.

import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient as createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SectionBadge, StatusBadge } from "@/components/ui/Badge";
import { Heading, Text } from "@/components/ui/Typography";
import { Alert } from "@/components/ui/Feedback";

function isEnvSet(value: string | undefined, placeholder: string): boolean {
  const trimmed = value?.trim();
  return Boolean(trimmed && trimmed !== placeholder);
}

async function SupabaseCheckContent() {
  await connection();

  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const urlSet = isEnvSet(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    "your-project-url-here"
  );
  const anonSet = isEnvSet(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    "your-publishable-or-anon-key-here"
  );
  const serviceRoleSet = isEnvSet(
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    "your-secret-or-service-role-key-here"
  );

  let serverStatus: { ok: boolean; detail: string } = {
    ok: false,
    detail: "Skipped (missing public env vars)",
  };
  let adminStatus: { ok: boolean; detail: string } = {
    ok: false,
    detail: "Skipped (missing env vars)",
  };

  if (urlSet && anonSet) {
    try {
      const supabase = await createServerSupabase();
      const { error } = await supabase.auth.getSession();
      serverStatus = error
        ? { ok: false, detail: error.message }
        : { ok: true, detail: "Connected" };
    } catch (err) {
      serverStatus = {
        ok: false,
        detail: err instanceof Error ? err.message : "Unknown error",
      };
    }
  }

  if (urlSet && anonSet && serviceRoleSet) {
    try {
      const admin = createAdminClient();
      const { error } = await admin.storage.listBuckets();
      adminStatus = error
        ? { ok: false, detail: error.message }
        : { ok: true, detail: "Connected" };
    } catch (err) {
      adminStatus = {
        ok: false,
        detail: err instanceof Error ? err.message : "Unknown error",
      };
    }
  }

  return (
    <main className="ds-container py-[var(--space-12)] max-w-2xl space-y-[var(--space-6)]">
      <div className="space-y-[var(--space-3)]">
        <SectionBadge>Development Only</SectionBadge>
        <Heading as="h1" variant="h2">
          Supabase Connection Check
        </Heading>
        <Text variant="body" muted>
          Verifies environment variables and connectivity for the server and admin Supabase clients.
        </Text>
      </div>

      <Alert
        variant="warning"
        title="Temporary dev route"
        description="Delete app/dev/supabase-check/page.tsx before launching to production."
      />

      <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
        <Heading as="h2" variant="h5">
          Environment Variables
        </Heading>
        <ul className="divide-y divide-border">
          <li className="flex items-center justify-between py-3">
            <span className="ds-small font-medium text-text">
              NEXT_PUBLIC_SUPABASE_URL
            </span>
            <StatusBadge variant={urlSet ? "success" : "error"}>
              {urlSet ? "set" : "missing"}
            </StatusBadge>
          </li>
          <li className="flex items-center justify-between py-3">
            <span className="ds-small font-medium text-text">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </span>
            <StatusBadge variant={anonSet ? "success" : "error"}>
              {anonSet ? "set" : "missing"}
            </StatusBadge>
          </li>
          <li className="flex items-center justify-between py-3">
            <span className="ds-small font-medium text-text">
              SUPABASE_SERVICE_ROLE_KEY
            </span>
            <StatusBadge variant={serviceRoleSet ? "success" : "error"}>
              {serviceRoleSet ? "set" : "missing"}
            </StatusBadge>
          </li>
        </ul>
      </section>

      <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
        <Heading as="h2" variant="h5">
          Client Connectivity
        </Heading>
        <ul className="divide-y divide-border">
          <li className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="ds-small font-medium text-text">
              Server Client (auth.getSession)
            </span>
            <StatusBadge variant={serverStatus.ok ? "success" : "error"}>
              {serverStatus.detail}
            </StatusBadge>
          </li>
          <li className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="ds-small font-medium text-text">
              Admin Client (storage.listBuckets)
            </span>
            <StatusBadge variant={adminStatus.ok ? "success" : "error"}>
              {adminStatus.detail}
            </StatusBadge>
          </li>
        </ul>
      </section>
    </main>
  );
}

export default function SupabaseCheckPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <SupabaseCheckContent />
    </Suspense>
  );
}
