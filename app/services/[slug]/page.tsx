import { Suspense } from "react";
import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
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
  const { slug } = await params;
  return <ServiceDetailClient slug={slug} />;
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
