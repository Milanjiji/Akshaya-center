import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminApplications, getAdminServices } from "@/lib/data-service";
import { AdminApplicationsClient } from "@/components/admin/AdminApplicationsClient";

const PAGE_SIZE = 10;

async function AdminApplicationsLoader({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    serviceId?: string;
    query?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: string;
  }>;
}) {
  await connection();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const filters = {
    status: sp.status || "all",
    serviceId: sp.serviceId || "all",
    query: sp.query || "",
    dateFrom: sp.dateFrom || "",
    dateTo: sp.dateTo || "",
    page,
  };

  const [{ rows, totalCount, statusCounts }, services] = await Promise.all([
    getAdminApplications({ ...filters, pageSize: PAGE_SIZE }),
    getAdminServices(),
  ]);

  return (
    <AdminApplicationsClient
      rows={rows}
      totalCount={totalCount}
      statusCounts={statusCounts}
      services={services}
      filters={filters}
      pageSize={PAGE_SIZE}
    />
  );
}

export default function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    serviceId?: string;
    query?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: string;
  }>;
}) {
  return (
    <Suspense fallback={null}>
      <AdminApplicationsLoader searchParams={searchParams} />
    </Suspense>
  );
}
