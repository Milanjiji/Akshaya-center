import { Suspense } from "react";
import { connection } from "next/server";
import { getCenterSettings } from "@/lib/data-service";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

async function AdminSettingsLoader() {
  await connection();
  const settings = await getCenterSettings();
  return <AdminSettingsClient initialSettings={settings} />;
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={null}>
      <AdminSettingsLoader />
    </Suspense>
  );
}
