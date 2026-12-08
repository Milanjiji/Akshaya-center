import { Suspense } from "react";
import { EditServiceClient } from "@/components/admin/EditServiceClient";

async function EditServiceLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditServiceClient id={id} />;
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
