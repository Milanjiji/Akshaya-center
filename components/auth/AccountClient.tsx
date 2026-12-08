"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { CENTRE_CONFIG } from "@/config/centre";
import { getRealFooterProps } from "@/config/footer";
import { Locale, TRANSLATIONS } from "@/config/translations";
import { logoutAction } from "@/app/actions/auth";
import type { UserProfile } from "@/lib/auth/session.server";
import { maskIndianPhone } from "@/lib/auth/phone";
import { formatIndiaDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { SectionBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import { EmptyState } from "@/components/ui/Feedback";
import { Footer, MobileBottomBar, Navbar } from "@/components/ui/Navigation";

export function AccountClient({ profile }: { profile: UserProfile }) {
  const [locale, setLocale] = useState<Locale>("en");
  const t = TRANSLATIONS[locale];
  const isMl = locale === "ml";
  const toggleLocale = () => setLocale((p) => (p === "en" ? "ml" : "en"));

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
          brandName={CENTRE_CONFIG.centreName}
          brandSubtitle={CENTRE_CONFIG.centreSubtitle}
          items={[
            { label: t.nav.links.home, href: "/" },
            { label: t.nav.links.services, href: "/services" },
            { label: t.nav.links.contact, href: "/#contact" },
          ]}
          ctaLabel={t.nav.cta}
          ctaHref="/#book"
          languageToggleLabel={t.nav.languageToggle}
          onToggleLocale={toggleLocale}
          user={{ username: profile.username, role: profile.role }}
          authLabels={t.auth}
        />
      </header>

      <main className="ds-container py-[var(--space-8)] sm:py-[var(--space-12)] space-y-[var(--space-8)]">
        {/* Profile Header */}
        <section className="rounded-lg bg-primary-50 p-[var(--space-6)] sm:p-[var(--space-8)] flex flex-col gap-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <SectionBadge>{t.auth.myApplications}</SectionBadge>
            <Heading as="h1" variant="h2">
              {t.auth.accountWelcome}, {profile.fullName || profile.username}
            </Heading>
            <Text variant="small" muted>
              @{profile.username} · {maskIndianPhone(profile.phone)} ·{" "}
              {t.auth.memberSince} {formatIndiaDate(profile.createdAt)}
            </Text>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {profile.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-navy px-5 ds-small font-semibold text-surface"
              >
                <ShieldCheck size={16} aria-hidden="true" />
                <span>{t.auth.adminPanel}</span>
              </Link>
            )}
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="md">
                <LogOut size={16} aria-hidden="true" />
                <span>{t.auth.logout}</span>
              </Button>
            </form>
          </div>
        </section>

        {/* My Applications Empty State */}
        <section className="space-y-[var(--space-4)]">
          <Heading as="h2" variant="h3">
            {t.auth.myApplications}
          </Heading>
          <EmptyState
            title={t.auth.emptyApplicationsTitle}
            description={t.auth.emptyApplicationsDesc}
          />
          <div className="flex justify-center pt-2">
            <Link
              href="/services"
              className="inline-flex min-h-12 items-center rounded-pill bg-navy px-6 ds-small font-semibold text-surface"
            >
              {t.auth.browseServices}
            </Link>
          </div>
        </section>
      </main>

      <div className="ds-container pb-[var(--space-8)]">
        <Footer
          {...getRealFooterProps(t)}
          languageToggleLabel={t.nav.languageToggle}
          onToggleLocale={toggleLocale}
        />
      </div>

      <MobileBottomBar
        callLabel={t.mobileBar.call}
        callHref={CENTRE_CONFIG.phoneHref}
        whatsappLabel={t.mobileBar.whatsapp}
        whatsappHref={CENTRE_CONFIG.whatsappHref}
        directionsLabel={t.mobileBar.directions}
        directionsHref={CENTRE_CONFIG.mapUrl}
      />
    </div>
  );
}
