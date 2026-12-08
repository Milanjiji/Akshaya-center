import { CENTRE_CONFIG } from "@/config/centre";
import type { Locale, TranslationContent } from "@/config/translations";
import type { CenterSettings, Service } from "@/types/models";
import type { FooterProps } from "@/components/ui/Navigation";

export function getRealFooterProps(
  t: TranslationContent,
  options?: { services?: Service[]; locale?: Locale; settings?: CenterSettings }
): Omit<FooterProps, "languageToggleLabel" | "onToggleLocale" | "className"> {
  const activeSettings = options?.settings ?? CENTRE_CONFIG;
  const isMl = options?.locale === "ml";
  const dynamicServiceLinks =
    options?.services && options.services.length > 0
      ? options.services.slice(0, 4).map((s) => ({
          label: isMl ? s.name_ml || s.name_en : s.name_en,
          href: `/services/${s.slug}`,
        }))
      : t.services.items.slice(0, 4).map((s) => ({
          label: s.title,
          href: "/services",
        }));

  return {
    brandName: activeSettings.centreName,
    brandSubtitle: activeSettings.centreSubtitle,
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
        links: dynamicServiceLinks,
      },
    ],
    contactTitle: t.footer.contactTitle,
    contactItems: [
      { label: activeSettings.address },
      { label: activeSettings.phone, href: activeSettings.phoneHref },
      { label: activeSettings.hoursDisplay },
    ],
    privacyLabel: t.footer.privacyLink,
    disclaimerLabel: t.footer.disclaimerLink,
    disclaimerText: t.footer.disclaimerText,
    copyright: t.footer.copyright,
  };
}
