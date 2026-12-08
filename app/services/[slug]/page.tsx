import { Suspense } from "react";
import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { ServiceDetailClient } from "@/components/services/ServiceDetailClient";

export const metadata: Metadata = {
  title: `Service Details | ${CENTRE_CONFIG.centreName}`,
  description: `Check required documents, fees, and apply online at ${CENTRE_CONFIG.centreName}.`,
};

async function ServiceDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, user] = await Promise.all([
    params,
    getCurrentUserWithProfile(),
  ]);
  return <ServiceDetailClient slug={slug} initialUser={user} />;
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ServiceDetailLoader params={params} />
    </Suspense>
  );
}
