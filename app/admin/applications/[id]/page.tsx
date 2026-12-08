import { Suspense } from "react";
import { ApplicationDetailClient } from "@/components/admin/ApplicationDetailClient";

async function ApplicationDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ApplicationDetailClient id={id} />;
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
