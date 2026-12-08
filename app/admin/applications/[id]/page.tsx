import { Suspense } from "react";
import { connection } from "next/server";
import { getApplicationById, getServiceById } from "@/lib/data-service";
import { ApplicationDetailClient } from "@/components/admin/ApplicationDetailClient";
import { AdminShell } from "@/components/ui/AdminShell";
import { EmptyState } from "@/components/ui/Feedback";

async function ApplicationDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const detail = await getApplicationById(id);

  if (!detail) {
    return (
      <AdminShell title="Application Not Found">
        <EmptyState
          title="Application not found"
          description="The requested application could not be found."
        />
      </AdminShell>
    );
  }

  const service = await getServiceById(detail.application.service_id);

  return (
    <ApplicationDetailClient
      application={detail.application}
      documents={detail.documents}
      history={detail.history}
      service={service}
    />
  );
}

export default function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ApplicationDetailLoader params={params} />
    </Suspense>
  );
}
