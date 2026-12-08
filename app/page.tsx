import { Suspense } from "react";
import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { HomeClient } from "@/components/home/HomeClient";

export const metadata: Metadata = {
  title: `${CENTRE_CONFIG.centreName} – Akshaya Centre in ${CENTRE_CONFIG.location}`,
  description: `Authorised Akshaya Centre in ${CENTRE_CONFIG.location}. Government certificates, Aadhaar & PAN services, utility bill payments, scholarships and welfare applications.`,
  openGraph: {
    title: `${CENTRE_CONFIG.centreName} – Akshaya Centre in ${CENTRE_CONFIG.location}`,
    description: `Certificates, Aadhaar & PAN help, bill payments and welfare applications at ${CENTRE_CONFIG.centreName}.`,
    type: "website",
  },
};

async function HomeWithUser() {
  const user = await getCurrentUserWithProfile();
  return <HomeClient initialUser={user} />;
}

export default function HomePage() {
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
      <Suspense fallback={<HomeClient initialUser={null} />}>
        <HomeWithUser />
      </Suspense>
    </>
  );
}
