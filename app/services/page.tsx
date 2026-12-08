import { Suspense } from "react";
import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { ServicesListClient } from "@/components/services/ServicesListClient";

export const metadata: Metadata = {
  title: `Services | ${CENTRE_CONFIG.centreName} (${CENTRE_CONFIG.centreSubtitle})`,
  description: `Browse government certificates, Aadhaar, PAN, utility bills, welfare and scholarship services at ${CENTRE_CONFIG.centreName}.`,
};

async function ServicesWithUser() {
  const user = await getCurrentUserWithProfile();
  return <ServicesListClient initialUser={user} />;
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<ServicesListClient initialUser={null} />}>
      <ServicesWithUser />
    </Suspense>
  );
}
