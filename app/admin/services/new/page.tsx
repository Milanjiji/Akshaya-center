import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminCategories } from "@/lib/data-service";
import { ServiceFormClient } from "@/components/admin/ServiceFormClient";

async function NewServiceLoader() {
  await connection();
  const categories = await getAdminCategories();
  return <ServiceFormClient categories={categories} />;
}

export default function AdminNewServicePage() {
  return (
    <Suspense fallback={null}>
      <NewServiceLoader />
    </Suspense>
  );
}
