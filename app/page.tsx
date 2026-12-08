import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import {
  getCategories,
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
  const [categories, popularServices, allServices] = await Promise.all([
    getCategories(),
    getPopularServices(),
    getServices(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: CENTRE_CONFIG.centreName,
    telephone: CENTRE_CONFIG.phone,
    email: CENTRE_CONFIG.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: CENTRE_CONFIG.address,
      addressLocality: CENTRE_CONFIG.location,
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
    openingHours: CENTRE_CONFIG.hoursDisplay,
    hasMap: CENTRE_CONFIG.mapUrl,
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
      />
    </>
  );
}
