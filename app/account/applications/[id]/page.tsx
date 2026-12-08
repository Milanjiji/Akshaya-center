import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { getCenterSettings, getMyApplicationDetail } from "@/lib/data-service";
import { EmptyState } from "@/components/ui/Feedback";
import { CustomerApplicationDetailClient } from "@/components/auth/CustomerApplicationDetailClient";

async function CustomerApplicationDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  await connection();
  const profile = await getCurrentUserWithProfile();
  if (!profile) {
    redirect("/login?next=/account");
  }

  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [detail, settings] = await Promise.all([
    getMyApplicationDetail(id),
    getCenterSettings(),
  ]);

  if (!detail) {
    return (
      <main className="ds-container py-[var(--space-12)] max-w-2xl space-y-6">
        <EmptyState
          title="Application not found"
          description="This application does not exist or you do not have permission to view it."
        />
        <div className="flex justify-center">
          <Link
            href="/account"
            className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-navy px-5 ds-small font-semibold text-surface"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to My Applications</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <CustomerApplicationDetailClient
      application={detail.application}
      documents={detail.documents}
      history={detail.history}
      extraFields={detail.extraFields}
      requiredDocuments={detail.requiredDocuments}
      settings={settings}
      initialEdit={sp.edit === "1"}
    />
  );
}

export default function CustomerApplicationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <CustomerApplicationDetailLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
