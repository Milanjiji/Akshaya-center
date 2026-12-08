import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import {
  getCategories,
  getCenterSettings,
  getPopularServices,
  getServices,
} from "@/lib/data-service";
import { HomeClient } from "@/components/home/HomeClient";
import { NavbarAuthSlot } from "@/components/auth/NavbarAuthSlot";

export const metadata: Metadata = {
  title: `${CENTRE_CONFIG.centreName} – Akshaya Centre in ${CENTRE_CONFIG.location}`,
  description: `Authorised Akshaya Centre in ${CENTRE_CONFIG.location}. Government certificates, Aadhaar & PAN services, utility bill payments, scholarships and welfare applications.`,
  openGraph: {
    title: `${CENTRE_CONFIG.centreName} – Akshaya Centre in ${CENTRE_CONFIG.location}`,
    description: `Certificates, Aadhaar & PAN help, bill payments and welfare applications at ${CENTRE_CONFIG.centreName}.`,
    type: "website",
  },
};

export default async function HomePage() {
  const [categories, popularServices, allServices, settings] = await Promise.all([
    getCategories(),
    getPopularServices(),
    getServices(),
    getCenterSettings(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: settings.centreName,
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: settings.location,
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
    openingHours: settings.hoursDisplay,
    hasMap: settings.mapUrl,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient
        authSlot={<NavbarAuthSlot />}
        categories={categories}
        popularServices={popularServices}
        allServices={allServices}
        settings={settings}
      />
    </>
  );
}
