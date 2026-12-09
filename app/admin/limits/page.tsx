import { Suspense } from "react";
import { connection } from "next/server";
import {
  getAdminAttachments,
  getAdminUsageOverview,
} from "@/lib/data-service";
import { AdminLimitsClient } from "@/components/admin/AdminLimitsClient";

async function AdminLimitsLoader() {
  await connection();
  const [usage, attachments] = await Promise.all([
    getAdminUsageOverview(),
    getAdminAttachments(),
  ]);

  return (
    <AdminLimitsClient
      usage={usage}
      attachments={attachments}
      nowMs={usage.serverNowMs}
    />
  );
}

export default function AdminLimitsPage() {
  return (
    <Suspense fallback={null}>
      <AdminLimitsLoader />
    </Suspense>
  );
}
