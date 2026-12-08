import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getAdminCategories, getServiceById } from "@/lib/data-service";
import { ServiceFormClient } from "@/components/admin/ServiceFormClient";
import { AdminShell } from "@/components/ui/AdminShell";
import { EmptyState } from "@/components/ui/Feedback";

async function EditServiceLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const [service, categories] = await Promise.all([
    getServiceById(id),
    getAdminCategories(),
  ]);

  if (!service) {
    return (
      <AdminShell title="Service Not Found">
        <EmptyState
          title="Service not found"
          description="The requested service could not be located."
        />
        <div className="mt-4 flex justify-center">
          <Link
            href="/admin/services"
            className="inline-flex min-h-11 items-center rounded-pill bg-navy px-5 ds-small font-semibold text-surface"
          >
            Back to Services
          </Link>
        </div>
      </AdminShell>
    );
  }

  return <ServiceFormClient categories={categories} existing={service} />;
}

export default function AdminEditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <EditServiceLoader params={params} />
    </Suspense>
  );
}
