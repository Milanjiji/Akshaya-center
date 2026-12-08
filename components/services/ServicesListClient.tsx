"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, FileCheck2, Phone } from "lucide-react";
import { CENTRE_CONFIG } from "@/config/centre";
import { getRealFooterProps } from "@/config/footer";
import { Locale, TRANSLATIONS } from "@/config/translations";
import { cn } from "@/lib/cn";
import type { Category, CenterSettings, Service } from "@/types/models";
import { formatINR } from "@/lib/format";
import { getCategoryIcon } from "@/lib/service-icons";
import { SectionBadge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import { SearchBar } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/Feedback";
import {
  Footer,
  MobileBottomBar,
  Navbar,
  NavItem,
  Tabs,
} from "@/components/ui/Navigation";

export function ServicesListClient({
  authSlot,
  categories = [],
  services = [],
  initialCategorySlug = "all",
  settings,
}: {
  authSlot?: React.ReactNode;
  categories?: Category[];
  services?: Service[];
  initialCategorySlug?: string;
  settings?: CenterSettings;
}) {
  const activeSettings = settings ?? CENTRE_CONFIG;
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>("en");
  const [query, setQuery] = useState("");
  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState(initialCategorySlug);

  const t = TRANSLATIONS[locale];
  const isMl = locale === "ml";
  const toggleLocale = () => setLocale((p) => (p === "en" ? "ml" : "en"));

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const selectedCategoryObj = categories.find(
    (c) => c.slug === selectedCategorySlug
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const matchesCat =
        selectedCategorySlug === "all" ||
        (selectedCategoryObj && s.category_id === selectedCategoryObj.id);
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        s.name_en.toLowerCase().includes(q) ||
        s.name_ml.toLowerCase().includes(q) ||
        s.short_description_en.toLowerCase().includes(q) ||
        s.short_description_ml.toLowerCase().includes(q)
      );
    });
  }, [services, query, selectedCategorySlug, selectedCategoryObj]);

  const navItems: NavItem[] = [
    { label: t.nav.links.home, href: "/" },
    { label: t.nav.links.services, href: "/services" },
    { label: t.nav.links.contact, href: "/#contact" },
  ];

  const tabItems = [
    { id: "all", label: isMl ? "എല്ലാം" : "All" },
    ...categories.map((c) => ({
      id: c.slug,
      label: isMl ? c.name_ml || c.name_en : c.name_en,
    })),
  ];

  const handleCategoryChange = (slug: string) => {
    setSelectedCategorySlug(slug);
    router.replace(slug === "all" ? "/services" : `/services?category=${slug}`, {
      scroll: false,
    });
  };

  return (
    <div
      lang={isMl ? "ml" : "en"}
      className={cn(
        "min-h-screen bg-surface pb-24 md:pb-0 overflow-x-clip",
        isMl && "font-malayalam"
      )}
    >
      <header className="ds-container pt-[var(--space-4)] sm:pt-[var(--space-6)]">
        <Navbar
          brandName={activeSettings.centreName}
          brandSubtitle={activeSettings.centreSubtitle}
          items={navItems}
          languageToggleLabel={t.nav.languageToggle}
          onToggleLocale={toggleLocale}
          openMenuLabel={t.nav.openMenu}
          closeMenuLabel={t.nav.closeMenu}
          authSlot={authSlot}
          authLabels={t.auth}
        />
      </header>

      <main className="ds-container py-[var(--space-8)] sm:py-[var(--space-12)] space-y-[var(--space-8)]">
        <section className="rounded-lg bg-primary-50 px-[var(--space-6)] py-[var(--space-8)] sm:px-[var(--space-12)] space-y-[var(--space-4)]">
          <SectionBadge>{isMl ? "സേവനങ്ങൾ" : "Services"}</SectionBadge>
          <Heading as="h1" variant="h1">
            {isMl ? "എല്ലാ സർക്കാർ സേവനങ്ങളും" : "All Government & Digital Services"}
          </Heading>
          <Text variant="body-l" muted className="max-w-2xl">
            {isMl
              ? "നിങ്ങൾക്ക് ആവശ്യമുള്ള സേവനം തിരഞ്ഞെടുത്ത് രേഖകളും ഫീസും പരിശോധിച്ച് ഓൺലൈനായി അപേക്ഷിക്കാം."
              : "Browse available services, check required documents and fees, and submit your application."}
          </Text>

          <div className="pt-[var(--space-2)] max-w-xl">
            <SearchBar
              label={isMl ? "സേവനം തിരയുക" : "Search services"}
              placeholder={
                isMl
                  ? "സേവനത്തിന്റെ പേര് തിരയുക (English / മലയാളം)"
                  : "Search by service name (English or Malayalam)"
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </section>

        <section aria-label="Service categories">
          <Tabs
            items={tabItems}
            activeId={selectedCategorySlug}
            onChange={handleCategoryChange}
            scrollable
          />
        </section>

        <section>
          {filtered.length === 0 ? (
            <>
              <EmptyState
                title={isMl ? "സേവനങ്ങളൊന്നും കണ്ടെത്തിയില്ല" : "No matching services found"}
                description={
                  isMl
                    ? "മറ്റൊരു വാക്ക് തിരയുകയോ ഞങ്ങളെ നേരിട്ട് വിളിക്കുകയോ ചെയ്യുക."
                    : "Try another keyword or call us directly for assistance."
                }
                className="py-[var(--space-12)]"
              />
              <div className="mt-[var(--space-4)] flex justify-center">
                <ButtonLink variant="primary" href={activeSettings.phoneHref}>
                  <Phone size={16} aria-hidden="true" />
                  <span>{isMl ? "ഞങ്ങളെ വിളിക്കുക" : "Call us"}</span>
                </ButtonLink>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((service) => {
                const cat = categoryMap.get(service.category_id);
                const name = isMl ? service.name_ml || service.name_en : service.name_en;
                const desc = isMl
                  ? service.short_description_ml || service.short_description_en
                  : service.short_description_en;

                return (
                  <article
                    key={service.id}
                    className="rounded-md border border-border bg-surface p-[var(--space-6)] flex flex-col justify-between gap-[var(--space-4)] transition-colors hover:border-primary-300 hover:bg-primary-50/30"
                  >
                    <div className="space-y-[var(--space-3)]">
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-primary-50 text-primary-500">
                          {getCategoryIcon(cat?.icon ?? "FileText")}
                        </div>
                        <span className="ds-small font-semibold text-navy bg-primary-50 rounded-pill px-3 py-1">
                          {formatINR(service.fee.total)}
                        </span>
                      </div>
                      <h2 className="ds-h5 text-text">{name}</h2>
                      <p className="ds-body text-text-muted">{desc}</p>
                    </div>

                    <div className="space-y-[var(--space-3)] border-t border-border pt-[var(--space-4)]">
                      <div className="flex flex-wrap items-center justify-between gap-2 ds-caption text-text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={14} aria-hidden="true" />
                          <span>{service.processing_time}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-navy">
                          <FileCheck2 size={14} aria-hidden="true" />
                          <span>
                            {isMl
                              ? `രേഖകൾ: ${service.required_documents.length}`
                              : `Docs: ${service.required_documents.length} needed`}
                          </span>
                        </span>
                      </div>

                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex min-h-12 w-full items-center justify-between rounded-pill border border-border-strong bg-surface px-4 ds-small font-semibold text-navy transition-colors hover:border-navy hover:bg-primary-50"
                      >
                        <span>{isMl ? "അപേക്ഷിക്കുക / വിശദാംശങ്ങൾ" : "Apply / View details"}</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <div className="ds-container pb-[var(--space-8)]">
        <Footer
          {...getRealFooterProps(t, {
            services,
            locale,
            settings: activeSettings,
          })}
          languageToggleLabel={t.nav.languageToggle}
          onToggleLocale={toggleLocale}
        />
      </div>

      <MobileBottomBar
        callLabel={t.mobileBar.call}
        callHref={activeSettings.phoneHref}
        whatsappLabel={t.mobileBar.whatsapp}
        whatsappHref={activeSettings.whatsappHref}
        directionsLabel={t.mobileBar.directions}
        directionsHref={activeSettings.mapUrl}
      />
    </div>
  );
}
