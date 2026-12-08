import type { Metadata } from "next";
import { CENTRE_CONFIG } from "@/config/centre";
import { ServicesListClient } from "@/components/services/ServicesListClient";

export const metadata: Metadata = {
  title: `Services | ${CENTRE_CONFIG.centreName} (${CENTRE_CONFIG.centreSubtitle})`,
  description: `Browse government certificates, Aadhaar, PAN, utility bills, welfare and scholarship services at ${CENTRE_CONFIG.centreName}.`,
};

export default function ServicesPage() {
  return <ServicesListClient />;
}
