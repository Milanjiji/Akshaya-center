"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Download, Phone } from "lucide-react";
import { CENTRE_CONFIG } from "@/config/centre";
import { getRealFooterProps } from "@/config/footer";
import { Locale, TRANSLATIONS } from "@/config/translations";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import type { Category, CenterSettings, Service } from "@/types/models";
import { SectionBadge, StatusBadge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import { Alert, EmptyState } from "@/components/ui/Feedback";
import { Accordion } from "@/components/ui/DataDisplay";
import {
  Breadcrumbs,
  Footer,
  MobileBottomBar,
  Navbar,
  NavItem,
} from "@/components/ui/Navigation";

export function ServiceDetailClient({
  service,
  category,
  authSlot,
  applySlot,
  settings,
}: {
  service: Service | null;
  category: Category | null;
  authSlot?: React.ReactNode;
  applySlot?: React.ReactNode;
  settings?: CenterSettings;
}) {
  const activeSettings = settings ?? CENTRE_CONFIG;
  const [locale, setLocale] = useState<Locale>("en");
  const t = TRANSLATIONS[locale];
  const isMl = locale === "ml";
  const toggleLocale = () => setLocale((p) => (p === "en" ? "ml" : "en"));

  const formRef = useRef<HTMLElement | null>(null);
  const [formInView, setFormInView] = useState(false);

  useEffect(() => {
    const el = formRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setFormInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [service?.id]);

  const navItems: NavItem[] = [
    { label: t.nav.links.home, href: "/" },
    { label: t.nav.links.services, href: "/services" },
    { label: t.nav.links.contact, href: "/#contact" },
  ];

  if (!service || !service.is_active) {
    return (
      <div className="min-h-screen bg-surface pb-24 md:pb-0">
        <header className="ds-container pt-[var(--space-4)] sm:pt-[var(--space-6)]">
          <Navbar
            brandName={activeSettings.centreName}
            brandSubtitle={activeSettings.centreSubtitle}
            items={navItems}
            languageToggleLabel={t.nav.languageToggle}
            onToggleLocale={toggleLocale}
            authSlot={authSlot}
            authLabels={t.auth}
          />
        </header>
        <main className="ds-container py-[var(--space-16)] max-w-xl">
          <EmptyState
            title="Service not available"
            description="This service is currently unavailable or could not be found. Browse our active services or call the centre."
          />
          <div className="mt-[var(--space-6)] flex flex-wrap justify-center gap-3">
            <Link
              href="/services"
              className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-navy px-5 ds-small font-semibold text-surface"
            >
              <span>Browse all services</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <ButtonLink variant="outline" href={activeSettings.phoneHref}>
              <Phone size={16} aria-hidden="true" />
              <span>Call Now</span>
            </ButtonLink>
          </div>
        </main>
      </div>
    );
  }

  const serviceName = isMl ? service.name_ml || service.name_en : service.name_en;
  const shortDesc = isMl
    ? service.short_description_ml || service.short_description_en
    : service.short_description_en;
  const fullDesc = isMl
    ? service.full_description_ml || service.full_description_en
    : service.full_description_en;
  const categoryName = category
    ? isMl
      ? category.name_ml || category.name_en
      : category.name_en
    : "Service";

  return (
    <div
      lang={isMl ? "ml" : "en"}
      className={cn(
        "min-h-screen bg-surface pb-28 md:pb-0 overflow-x-clip",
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
          authSlot={authSlot}
          authLabels={t.auth}
        />
      </header>

      <main className="ds-container py-[var(--space-8)] space-y-[var(--space-8)]">
        <section className="space-y-[var(--space-4)]">
          <Breadcrumbs
            items={[
              { label: t.nav.links.home, href: "/" },
              { label: t.nav.links.services, href: "/services" },
              { label: serviceName },
            ]}
          />
          <div className="rounded-lg bg-primary-50 p-[var(--space-6)] sm:p-[var(--space-8)] space-y-[var(--space-3)]">
            <SectionBadge>{categoryName}</SectionBadge>
            <Heading as="h1" variant="h1">
              {serviceName}
            </Heading>
            <Text variant="body-l" muted className="max-w-2xl">
              {shortDesc}
            </Text>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-[var(--space-8)] lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-[var(--space-6)]">
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="ds-small text-text-muted flex items-center gap-2">
                  <Clock size={16} className="text-primary-500" aria-hidden="true" />
                  <span>Processing time</span>
                </span>
                <span className="ds-small font-semibold text-navy">
                  {service.processing_time}
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="ds-h5 text-navy">Fee Breakdown</h2>
                <div className="flex justify-between ds-small text-text-muted">
                  <span>Government Fee</span>
                  <span>{formatINR(service.fee.government_fee)}</span>
                </div>
                <div className="flex justify-between ds-small text-text-muted">
                  <span>Service Charge</span>
                  <span>{formatINR(service.fee.service_charge)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 ds-h5 text-navy">
                  <span>Total</span>
                  <span>{formatINR(service.fee.total)}</span>
                </div>
                {service.fee.note && (
                  <p className="ds-caption text-text-muted">{service.fee.note}</p>
                )}
              </div>

              {activeSettings.upiId.trim() && service.fee.total > 0 ? (
                <Alert
                  variant="info"
                  title="Pay via UPI & upload screenshot"
                  description="Scan the UPI QR code in the application form below and upload your payment screenshot."
                />
              ) : (
                <Alert
                  variant="info"
                  title="Payment is collected at the centre"
                  description="No online payment is required when submitting this request."
                />
              )}
            </section>

            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-3)]">
              <h2 className="ds-h5 text-navy">About this service</h2>
              <Text variant="body" muted>
                {fullDesc}
              </Text>
            </section>
          </div>

          <section className="lg:col-span-7 rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-6)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="ds-h4 text-navy">Documents required</h2>
              <Button
                variant="outline-pill"
                size="sm"
                onClick={() => window.print()}
              >
                <Download size={15} aria-hidden="true" />
                <span>Download checklist</span>
              </Button>
            </div>

            {service.required_documents.length === 0 ? (
              <p className="ds-body text-text-muted">
                No specific documents listed. Please carry a valid photo ID.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {service.required_documents.map((doc) => (
                  <li key={doc.id} className="py-[var(--space-4)] first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="ds-h5 text-text">
                        {isMl ? doc.name_ml || doc.name_en : doc.name_en}
                      </span>
                      <StatusBadge variant={doc.is_mandatory ? "warning" : "info"}>
                        {doc.is_mandatory ? "Mandatory" : "Optional"}
                      </StatusBadge>
                    </div>
                    {doc.description && (
                      <p className="ds-small text-text-muted">{doc.description}</p>
                    )}
                    <p className="ds-caption text-text-subtle">
                      Formats: {doc.accepted_formats.join(", ").toUpperCase()} · Max {doc.max_size_mb} MB
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section
          id="apply-form"
          ref={formRef}
          className="rounded-lg border border-border bg-surface p-[var(--space-6)] sm:p-[var(--space-8)] space-y-[var(--space-6)]"
        >
          <div>
            <SectionBadge>Online Request</SectionBadge>
            <Heading as="h2" variant="h3" className="mt-3">
              Apply for {serviceName}
            </Heading>
          </div>
          {applySlot}
        </section>

        <section className="space-y-[var(--space-4)]">
          <Heading as="h2" variant="h3">
            Common Questions
          </Heading>
          <Accordion
            items={t.faq.items.slice(0, 3).map((q) => ({
              id: q.id,
              title: q.question,
              content: q.answer,
            }))}
          />
        </section>
      </main>

      {!formInView && (
        <div className="fixed inset-x-0 bottom-16 z-30 px-4 pb-2 md:hidden pointer-events-none">
          <a
            href="#apply-form"
            className="pointer-events-auto flex min-h-12 w-full items-center justify-between rounded-pill bg-navy px-5 ds-small font-semibold text-surface shadow-[var(--shadow-md)]"
          >
            <span>Apply now</span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      )}

      <div className="ds-container pb-[var(--space-8)]">
        <Footer
          {...getRealFooterProps(t, { locale, settings: activeSettings })}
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
