"use client";

import Link from "next/link";
import { getServiceById, useDataStore } from "@/lib/data-service";
import { ServiceFormClient } from "@/components/admin/ServiceFormClient";
import { AdminShell } from "@/components/ui/AdminShell";
import { EmptyState } from "@/components/ui/Feedback";

export function EditServiceClient({ id }: { id: string }) {
  useDataStore();
  const service = getServiceById(id);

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

  return <ServiceFormClient existing={service} />;
}
