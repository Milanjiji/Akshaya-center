import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminCategories, getAdminServices } from "@/lib/data-service";
import { AdminServicesClient } from "@/components/admin/AdminServicesClient";

async function AdminServicesLoader() {
  await connection();
  const [services, categories] = await Promise.all([
    getAdminServices(),
    getAdminCategories(),
  ]);
  return <AdminServicesClient services={services} categories={categories} />;
}

export default function AdminServicesPage() {
  return (
    <Suspense fallback={null}>
      <AdminServicesLoader />
    </Suspense>
  );
}
