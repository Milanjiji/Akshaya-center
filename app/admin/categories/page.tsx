import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminCategories, getAdminServices } from "@/lib/data-service";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

async function AdminCategoriesLoader() {
  await connection();
  const [categories, services] = await Promise.all([
    getAdminCategories(),
    getAdminServices(),
  ]);
  return <AdminCategoriesClient categories={categories} services={services} />;
}

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={null}>
      <AdminCategoriesLoader />
    </Suspense>
  );
}
