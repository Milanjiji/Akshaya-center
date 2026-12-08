import { Suspense } from "react";
import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCategories, getServices } from "@/lib/data-service";
import { ServicesListClient } from "@/components/services/ServicesListClient";
import { NavbarAuthSlot } from "@/components/auth/NavbarAuthSlot";

export const metadata: Metadata = {
  title: `Services | ${CENTRE_CONFIG.centreName} (${CENTRE_CONFIG.centreSubtitle})`,
  description: `Browse government certificates, Aadhaar, PAN, utility bills, welfare and scholarship services at ${CENTRE_CONFIG.centreName}.`,
};

async function ServicesSearchSync({
  searchParams,
  categories,
  services,
}: {
  searchParams: Promise<{ category?: string }>;
  categories: Awaited<ReturnType<typeof getCategories>>;
  services: Awaited<ReturnType<typeof getServices>>;
}) {
  const { category } = await searchParams;
  return (
    <ServicesListClient
      authSlot={<NavbarAuthSlot />}
      categories={categories}
      services={services}
      initialCategorySlug={category || "all"}
    />
  );
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [categories, services] = await Promise.all([
    getCategories(),
    getServices(),
  ]);

  return (
    <Suspense
      fallback={
        <ServicesListClient
          authSlot={<NavbarAuthSlot />}
          categories={categories}
          services={services}
        />
      }
    >
      <ServicesSearchSync
        searchParams={searchParams}
        categories={categories}
        services={services}
      />
    </Suspense>
  );
}
