import { Suspense } from "react";
import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCategories, getCenterSettings, getServices } from "@/lib/data-service";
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
  settings,
}: {
  searchParams: Promise<{ category?: string }>;
  categories: Awaited<ReturnType<typeof getCategories>>;
  services: Awaited<ReturnType<typeof getServices>>;
  settings: Awaited<ReturnType<typeof getCenterSettings>>;
}) {
  const { category } = await searchParams;
  return (
    <ServicesListClient
      authSlot={<NavbarAuthSlot />}
      categories={categories}
      services={services}
      initialCategorySlug={category || "all"}
      settings={settings}
    />
  );
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [categories, services, settings] = await Promise.all([
    getCategories(),
    getServices(),
    getCenterSettings(),
  ]);

  return (
    <Suspense
      fallback={
        <ServicesListClient
          authSlot={<NavbarAuthSlot />}
          categories={categories}
          services={services}
          settings={settings}
        />
      }
    >
      <ServicesSearchSync
        searchParams={searchParams}
        categories={categories}
        services={services}
        settings={settings}
      />
    </Suspense>
  );
}
