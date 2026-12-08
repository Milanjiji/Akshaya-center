import { CENTRE_CONFIG } from "@/config/centre";
import type { TranslationContent } from "@/config/translations";
import type { FooterProps } from "@/components/ui/Navigation";

export function getRealFooterProps(
  t: TranslationContent
): Omit<FooterProps, "languageToggleLabel" | "onToggleLocale" | "className"> {
  return {
    brandName: CENTRE_CONFIG.centreName,
    brandSubtitle: CENTRE_CONFIG.centreSubtitle,
    description: t.footer.description,
    groups: [
      {
        id: "quick-links",
        title: t.footer.quickLinksTitle,
        links: [
          { label: t.nav.links.home, href: "/" },
          { label: t.nav.links.services, href: "/services" },
          { label: t.nav.links.announcements, href: "/#announcements" },
          { label: t.nav.links.contact, href: "/#contact" },
        ],
      },
      {
        id: "popular-services",
        title: t.footer.servicesLinksTitle,
        links: t.services.items.slice(0, 4).map((s) => ({
          label: s.title,
          href: "/services",
        })),
      },
    ],
    contactTitle: t.footer.contactTitle,
    contactItems: [
      { label: CENTRE_CONFIG.address },
      { label: CENTRE_CONFIG.phone, href: CENTRE_CONFIG.phoneHref },
      { label: CENTRE_CONFIG.hoursDisplay },
    ],
    privacyLabel: t.footer.privacyLink,
    disclaimerLabel: t.footer.disclaimerLink,
    disclaimerText: t.footer.disclaimerText,
    copyright: t.footer.copyright,
  };
}
