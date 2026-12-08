import { Suspense } from "react";
import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { getCategories, getServiceBySlug } from "@/lib/data-service";
import { ServiceDetailClient } from "@/components/services/ServiceDetailClient";
import { NavbarAuthSlot } from "@/components/auth/NavbarAuthSlot";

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
  const [service, categories, user] = await Promise.all([
    getServiceBySlug(slug),
    getCategories(),
    getCurrentUserWithProfile(),
  ]);

  const category = service
    ? categories.find((c) => c.id === service.category_id) ?? null
    : null;

  return (
    <ServiceDetailClient
      slug={slug}
      service={service}
      category={category}
      initialUser={user}
      authSlot={<NavbarAuthSlot />}
    />
  );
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
