import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { getCenterSettings, getMyApplications } from "@/lib/data-service";
import { AccountClient } from "@/components/auth/AccountClient";

export const metadata: Metadata = {
  title: `My Account | ${CENTRE_CONFIG.centreName}`,
};

async function AccountLoader() {
  await connection();
  const profile = await getCurrentUserWithProfile();
  if (!profile) {
    redirect("/login?next=/account");
  }
  const [applications, settings] = await Promise.all([
    getMyApplications(),
    getCenterSettings(),
  ]);
  return (
    <AccountClient
      profile={profile}
      applications={applications}
      settings={settings}
    />
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={null}>
      <AccountLoader />
    </Suspense>
  );
}
