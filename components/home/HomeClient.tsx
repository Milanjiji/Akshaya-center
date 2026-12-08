"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { CENTRE_CONFIG } from "@/config/centre";
import { getRealFooterProps } from "@/config/footer";
import { Locale, TRANSLATIONS } from "@/config/translations";
import type { Category, CenterSettings, Service } from "@/types/models";
import { getCategoryIcon } from "@/lib/service-icons";
import { OpenStatusBadge } from "./OpenStatusBadge";
import { cn } from "@/lib/cn";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SectionBadge } from "@/components/ui/Badge";
import { Heading, Text, TwoToneHeading } from "@/components/ui/Typography";
import {
  AnnouncementCard,
  FeatureCard,
  ServiceCard,
  StatBlock,
  TestimonialCard,
} from "@/components/ui/Card";
import { SearchBar } from "@/components/ui/Input";
import {
  Footer,
  MobileBottomBar,
  Navbar,
  NavItem,
  Tabs,
} from "@/components/ui/Navigation";
import { Stepper } from "@/components/ui/Feedback";
import { Accordion, AvatarStack } from "@/components/ui/DataDisplay";

function getFeatureIcon(id: string) {
  switch (id) {
    case "staff":
      return <Award size={22} aria-hidden="true" />;
    case "charges":
      return <CreditCard size={22} aria-hidden="true" />;
    case "speed":
      return <Clock size={22} aria-hidden="true" />;
    default:
      return <ShieldCheck size={22} aria-hidden="true" />;
  }
}

export function HomeClient({
  authSlot,
  categories = [],
  popularServices = [],
  allServices = [],
  settings,
}: {
  authSlot?: React.ReactNode;
  categories?: Category[];
  popularServices?: Service[];
  allServices?: Service[];
  settings?: CenterSettings;
}) {
  const activeSettings = settings ?? CENTRE_CONFIG;
  const [locale, setLocale] = useState<Locale>("en");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [mapLoaded, setMapLoaded] = useState(false);

  const t = TRANSLATIONS[locale];
  const isMalayalam = locale === "ml";
  const toggleLocale = () => setLocale((prev) => (prev === "en" ? "ml" : "en"));

  const navItems: NavItem[] = [
    { label: t.nav.links.home, href: "#top" },
    { label: t.nav.links.services, href: "/services" },
    { label: t.nav.links.about, href: "#why-us" },
    { label: t.nav.links.contact, href: "#contact" },
  ];

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allServices.filter(
      (s) =>
        s.name_en.toLowerCase().includes(q) ||
        s.name_ml.toLowerCase().includes(q) ||
        s.short_description_en.toLowerCase().includes(q)
    );
  }, [searchQuery, allServices]);

  const filteredServices = useMemo(() => {
    const base = popularServices.length > 0 ? popularServices : allServices.slice(0, 8);
    if (selectedCategory === "all") return base;
    return allServices.filter((s) => s.category_id === selectedCategory);
  }, [selectedCategory, popularServices, allServices]);

  const categoryTabs = [
    { id: "all", label: isMalayalam ? "എല്ലാം" : "All" },
    ...categories.map((c) => ({
      id: c.id,
      label: isMalayalam ? c.name_ml || c.name_en : c.name_en,
    })),
  ];

  return (
    <div
      id="top"
      lang={isMalayalam ? "ml" : "en"}
      className={cn(
        "min-h-screen bg-surface pb-24 md:pb-0 overflow-x-clip",
        isMalayalam && "font-malayalam"
      )}
    >
      {/* 1. NAVBAR */}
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

      <main>
        {/* 2. HERO */}
        <section className="ds-container pt-[var(--space-6)] sm:pt-[var(--space-8)]">
          <div className="rounded-lg bg-primary-50 px-[var(--space-4)] py-[var(--space-8)] sm:px-[var(--space-12)] sm:py-[var(--space-16)]">
            <div className="mx-auto max-w-3xl text-center space-y-[var(--space-4)] sm:space-y-[var(--space-6)]">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <SectionBadge>{t.hero.badge}</SectionBadge>
                <OpenStatusBadge
                  openLabel={t.hero.openNow}
                  closedLabel={t.hero.closedNow}
                  todayLabel={t.hero.todayLabel}
                  hoursDisplay={activeSettings.hoursDisplay}
                />
              </div>

              <TwoToneHeading
                as="h1"
                variant="display"
                primary={t.hero.headingPrimary}
                muted={t.hero.headingMuted}
              />

              <Text variant="body-l" muted className="max-w-xl mx-auto">
                {t.hero.subtext}
              </Text>

              {/* Prominent Service Search Bar */}
              <div className="relative mx-auto max-w-xl text-left pt-[var(--space-2)]">
                <SearchBar
                  label={t.hero.searchLabel}
                  placeholder={t.hero.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 z-20 mt-2 rounded-md border border-border bg-surface p-2 shadow-[var(--shadow-md)]">
                    {searchResults.length === 0 ? (
                      <p className="px-3 py-2 ds-small text-text-muted">
                        {t.hero.noSearchResults}
                      </p>
                    ) : (
                      <ul className="divide-y divide-border">
                        {searchResults.slice(0, 6).map((item) => (
                          <li key={item.id}>
                            <a
                              href={`/services/${item.slug}`}
                              onClick={() => setSearchQuery("")}
                              className="flex min-h-12 items-center justify-between gap-3 rounded-sm px-3 py-2 hover:bg-primary-50"
                            >
                              <div>
                                <div className="ds-small font-semibold text-navy">
                                  {isMalayalam ? item.name_ml || item.name_en : item.name_en}
                                </div>
                                <div className="ds-caption text-text-muted">
                                  {t.services.documentsLabel(item.required_documents.length)}
                                </div>
                              </div>
                              <ArrowRight
                                size={16}
                                className="text-primary-500 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-[var(--space-3)] pt-[var(--space-2)]">
                <ButtonLink
                  variant="primary"
                  size="lg"
                  href="/services"
                  className="w-full sm:w-auto justify-between sm:justify-center"
                >
                  {t.hero.bookCta}
                </ButtonLink>
                <ButtonLink
                  variant="outline"
                  size="lg"
                  href={activeSettings.phoneHref}
                  className="w-full sm:w-auto"
                >
                  <Phone size={18} aria-hidden="true" />
                  <span>{t.hero.callCta}</span>
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>

        {/* 3. QUICK INFO STRIP */}
        <section className="ds-container pt-[var(--space-6)]">
          <div className="grid grid-cols-2 gap-[var(--space-3)] lg:grid-cols-4 lg:gap-[var(--space-4)]">
            <div className="rounded-md border border-border bg-surface p-[var(--space-4)] flex items-start gap-3">
              <Clock size={20} className="text-primary-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="ds-caption text-text-muted">{t.quickInfo.hoursLabel}</div>
                <div className="ds-small font-semibold text-navy break-words">
                  {activeSettings.hoursDisplay}
                </div>
              </div>
            </div>

            <div className="rounded-md border border-border bg-surface p-[var(--space-4)] flex items-start gap-3">
              <MapPin size={20} className="text-primary-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="ds-caption text-text-muted">{t.quickInfo.locationLabel}</div>
                <div className="ds-small font-semibold text-navy break-words">
                  {activeSettings.location}
                </div>
              </div>
            </div>

            <a
              href={activeSettings.phoneHref}
              className="rounded-md border border-border bg-surface p-[var(--space-4)] flex items-start gap-3 hover:border-primary-300 hover:bg-primary-50/40 transition-colors"
            >
              <Phone size={20} className="text-primary-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="ds-caption text-text-muted">{t.quickInfo.phoneLabel}</div>
                <div className="ds-small font-semibold text-primary-500 break-words">
                  {activeSettings.phone}
                </div>
              </div>
            </a>

            <div className="rounded-md border border-border bg-surface p-[var(--space-4)] flex items-start gap-3">
              <Lock size={20} className="text-primary-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="ds-caption text-text-muted">{t.quickInfo.privacyLabel}</div>
                <div className="ds-small font-semibold text-navy break-words">
                  {t.quickInfo.privacyValue}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. POPULAR SERVICES */}
        <section id="services" className="ds-section ds-container">
          <div className="flex flex-col gap-[var(--space-6)] mb-[var(--space-8)] md:flex-row md:items-end md:justify-between">
            <div className="space-y-[var(--space-3)] max-w-xl">
              <SectionBadge>{t.services.badge}</SectionBadge>
              <Heading as="h2" variant="h2">
                {t.services.heading}
              </Heading>
              <Text variant="body" muted>
                {t.services.subtext}
              </Text>
            </div>
            <ButtonLink variant="outline-pill" size="md" href="/services" className="self-start">
              {t.services.viewAll}
            </ButtonLink>
          </div>

          {/* Horizontally scrollable pill category tabs on mobile */}
          <div className="mb-[var(--space-6)]">
            <Tabs
              items={categoryTabs}
              activeId={selectedCategory}
              onChange={setSelectedCategory}
              scrollable
            />
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 lg:grid-cols-4">
            {filteredServices.map((service) => {
              const cat = categoryMap.get(service.category_id);
              return (
                <ServiceCard
                  key={service.id}
                  icon={getCategoryIcon(cat?.icon ?? "FileText")}
                  title={isMalayalam ? service.name_ml || service.name_en : service.name_en}
                  description={
                    isMalayalam
                      ? service.short_description_ml || service.short_description_en
                      : service.short_description_en
                  }
                  metaText={t.services.documentsLabel(service.required_documents.length)}
                  actionLabel={t.services.viewService}
                  href={`/services/${service.slug}`}
                />
              );
            })}
          </div>
        </section>

        {/* 5. HOW IT WORKS */}
        <section className="bg-primary-50 ds-section">
          <div className="ds-container space-y-[var(--space-8)]">
            <div className="space-y-[var(--space-3)]">
              <SectionBadge>{t.howItWorks.badge}</SectionBadge>
              <Heading as="h2" variant="h2">
                {t.howItWorks.heading}
              </Heading>
            </div>
            <div className="rounded-lg bg-surface p-[var(--space-6)] sm:p-[var(--space-8)] border border-border">
              <Stepper
                steps={t.howItWorks.steps.map((s, idx) => ({
                  label: s.label,
                  description: s.description,
                  status: idx === 0 ? "completed" : idx === 1 ? "active" : "upcoming",
                }))}
              />
            </div>
          </div>
        </section>

        {/* 6. DOCUMENT CHECKLIST PREVIEW */}
        <section id="checklist" className="ds-section ds-container">
          <div className="grid grid-cols-1 gap-[var(--space-8)] lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-[var(--space-4)]">
              <SectionBadge>{t.checklist.badge}</SectionBadge>
              <TwoToneHeading
                as="h2"
                variant="h2"
                primary={t.checklist.headingPrimary}
                muted={t.checklist.headingMuted}
              />
              <Text variant="body" muted>
                {t.checklist.subtext}
              </Text>
            </div>

            <div className="lg:col-span-7">
              <Accordion
                defaultOpenId={t.checklist.items[0]?.id}
                items={t.checklist.items.map((item) => ({
                  id: item.id,
                  title: item.title,
                  content: (
                    <ul className="space-y-2">
                      {item.documents.map((doc, idx) => (
                        <li key={idx} className="flex items-start gap-2 ds-body text-text">
                          <FileCheck2
                            size={18}
                            className="text-primary-500 shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  ),
                  ctaLabel: item.downloadLabel,
                  ctaHref: item.downloadHref,
                }))}
              />
            </div>
          </div>
        </section>

        {/* 7. WHY CHOOSE US */}
        <section id="why-us" className="bg-surface-alt ds-section">
          <div className="ds-container space-y-[var(--space-12)]">
            <div className="max-w-2xl space-y-[var(--space-3)]">
              <SectionBadge>{t.whyUs.badge}</SectionBadge>
              <TwoToneHeading
                as="h2"
                variant="h2"
                primary={t.whyUs.headingPrimary}
                muted={t.whyUs.headingMuted}
              />
            </div>

            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 lg:grid-cols-4">
              {t.whyUs.features.map((f) => (
                <FeatureCard
                  key={f.id}
                  icon={getFeatureIcon(f.id)}
                  title={f.title}
                  description={f.description}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-[var(--space-6)] rounded-lg border border-border bg-surface p-[var(--space-6)] sm:p-[var(--space-8)] lg:grid-cols-3">
              {t.whyUs.stats.map((stat, idx) => {
                const statValue =
                  idx === 0
                    ? `${activeSettings.stats.years}+`
                    : idx === 1
                    ? `${activeSettings.stats.customers}+`
                    : `${activeSettings.stats.services}+`;
                return (
                  <StatBlock
                    key={idx}
                    value={statValue}
                    title={stat.title}
                    description={stat.description}
                    className={idx === 2 ? "col-span-2 lg:col-span-1" : undefined}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. ANNOUNCEMENTS & DEADLINES */}
        <section id="announcements" className="ds-section ds-container">
          <div className="flex flex-col gap-[var(--space-4)] mb-[var(--space-8)] sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-[var(--space-3)]">
              <SectionBadge dotColor="accent">{t.announcements.badge}</SectionBadge>
              <Heading as="h2" variant="h2">
                {t.announcements.heading}
              </Heading>
            </div>
            <ButtonLink variant="outline-pill" size="sm" href="#contact" className="self-start">
              {t.announcements.viewAll}
            </ButtonLink>
          </div>

          <div className="flex gap-[var(--space-4)] overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
            {t.announcements.items.map((item) => (
              <AnnouncementCard
                key={item.id}
                date={item.date}
                categoryLabel={item.categoryLabel}
                categoryVariant={item.categoryVariant}
                title={item.title}
                excerpt={item.excerpt}
                readMoreLabel={t.announcements.readMore}
                href={item.href}
                className="w-[84%] shrink-0 snap-start md:w-auto"
              />
            ))}
          </div>
        </section>

        {/* 9. TRACK YOUR APPLICATION */}
        <section className="ds-container pb-[var(--space-16)]">
          <div className="rounded-lg bg-primary-50 p-[var(--space-6)] sm:p-[var(--space-12)] space-y-[var(--space-6)]">
            <div className="space-y-[var(--space-3)]">
              <SectionBadge>{t.track.badge}</SectionBadge>
              <Heading as="h2" variant="h2">
                {t.track.heading}
              </Heading>
            </div>

            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 lg:grid-cols-4">
              {t.track.portals.map((portal) => (
                <a
                  key={portal.id}
                  href={portal.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between gap-[var(--space-4)] rounded-md border border-border bg-surface p-[var(--space-6)] transition-colors hover:border-primary-400"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="ds-h5 text-navy">{portal.name}</h3>
                      <ExternalLink
                        size={16}
                        className="text-primary-500 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="ds-small text-text-muted">{portal.description}</p>
                  </div>
                  <span className="ds-small font-semibold text-primary-500 group-hover:text-primary-600">
                    {t.track.openPortal}
                  </span>
                </a>
              ))}
            </div>

            <p className="ds-small text-text-muted flex items-center gap-2">
              <BadgeCheck size={16} className="text-primary-500 shrink-0" aria-hidden="true" />
              <span>{t.track.note}</span>
            </p>
          </div>
        </section>

        {/* 10. TESTIMONIALS */}
        <section className="ds-section ds-container">
          <div className="flex flex-col gap-[var(--space-6)] mb-[var(--space-8)] md:flex-row md:items-end md:justify-between">
            <div className="space-y-[var(--space-3)]">
              <SectionBadge>{t.testimonials.badge}</SectionBadge>
              <Heading as="h2" variant="h2">
                {t.testimonials.heading}
              </Heading>
              <AvatarStack
                caption={
                  isMalayalam
                    ? `ഗൂഗിളിൽ ${activeSettings.stats.rating} റേറ്റിംഗ്`
                    : `Rated ${activeSettings.stats.rating} on Google`
                }
              />
            </div>
            <ButtonLink
              variant="outline-pill"
              size="sm"
              href={activeSettings.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start"
            >
              {t.testimonials.googleLinkLabel}
            </ButtonLink>
          </div>

          <div className="flex gap-[var(--space-4)] overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
            {t.testimonials.items.map((item) => (
              <TestimonialCard
                key={item.id}
                quote={item.quote}
                author={item.author}
                role={item.role}
                rating={item.rating}
                className="w-[84%] shrink-0 snap-start md:w-auto"
              />
            ))}
          </div>
        </section>

        {/* 11. FAQ */}
        <section className="bg-surface-alt ds-section">
          <div className="ds-container max-w-3xl space-y-[var(--space-8)]">
            <div className="text-center space-y-[var(--space-3)]">
              <SectionBadge>{t.faq.badge}</SectionBadge>
              <Heading as="h2" variant="h2">
                {t.faq.heading}
              </Heading>
            </div>
            <Accordion
              defaultOpenId={t.faq.items[0]?.id}
              items={t.faq.items.map((q) => ({
                id: q.id,
                title: q.question,
                content: q.answer,
              }))}
            />
          </div>
        </section>

        {/* 12. LOCATION & CONTACT */}
        <section id="contact" className="ds-section ds-container">
          <div className="space-y-[var(--space-3)] mb-[var(--space-8)]">
            <SectionBadge>{t.location.badge}</SectionBadge>
            <Heading as="h2" variant="h2">
              {t.location.heading}
            </Heading>
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-8)] lg:grid-cols-12">
            {/* Contact Details & Hours */}
            <div className="lg:col-span-6 space-y-[var(--space-6)] rounded-lg border border-border bg-surface p-[var(--space-6)] sm:p-[var(--space-8)]">
              <dl className="space-y-[var(--space-4)]">
                <div>
                  <dt className="ds-caption text-text-muted">{t.location.addressLabel}</dt>
                  <dd className="ds-body font-medium text-text">{activeSettings.address}</dd>
                </div>
                <div>
                  <dt className="ds-caption text-text-muted">{t.location.landmarkLabel}</dt>
                  <dd className="ds-body text-text">{activeSettings.landmark}</dd>
                </div>
                <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
                  <div>
                    <dt className="ds-caption text-text-muted">{t.location.phoneLabel}</dt>
                    <dd>
                      <a
                        href={activeSettings.phoneHref}
                        className="inline-flex min-h-12 items-center ds-body font-semibold text-primary-500 hover:text-primary-600"
                      >
                        {activeSettings.phone}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="ds-caption text-text-muted">{t.location.whatsappLabel}</dt>
                    <dd>
                      <a
                        href={activeSettings.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center ds-body font-semibold text-primary-500 hover:text-primary-600"
                      >
                        {activeSettings.whatsapp}
                      </a>
                    </dd>
                  </div>
                </div>
                <div>
                  <dt className="ds-caption text-text-muted">{t.location.emailLabel}</dt>
                  <dd>
                    <a
                      href={activeSettings.emailHref}
                      className="inline-flex min-h-12 items-center ds-body text-primary-500 hover:text-primary-600"
                    >
                      {activeSettings.email}
                    </a>
                  </dd>
                </div>
              </dl>

              {/* Opening Hours Table */}
              <div className="border-t border-border pt-[var(--space-4)]">
                <h3 className="ds-h5 text-navy mb-[var(--space-3)]">
                  {t.location.hoursHeading}
                </h3>
                <table className="w-full text-left border-collapse">
                  <tbody>
                    {t.location.hoursRows.map((row, idx) => (
                      <tr key={row.days} className="border-b border-border last:border-b-0">
                        <td className="py-2.5 ds-small font-medium text-text">{row.days}</td>
                        <td className="py-2.5 ds-small text-text-muted text-right">
                          {idx === 0 ? activeSettings.hoursDisplay : row.time}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-[var(--space-3)] pt-[var(--space-2)]">
                <ButtonLink
                  variant="primary"
                  size="md"
                  href={activeSettings.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto justify-between sm:justify-center"
                >
                  {t.location.directionsCta}
                </ButtonLink>
                <ButtonLink
                  variant="outline"
                  size="md"
                  href={activeSettings.phoneHref}
                  className="w-full sm:w-auto"
                >
                  <Phone size={16} aria-hidden="true" />
                  <span>{t.location.callCta}</span>
                </ButtonLink>
                <ButtonLink
                  variant="outline"
                  size="md"
                  href={activeSettings.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>{t.location.whatsappCta}</span>
                </ButtonLink>
              </div>
            </div>

            {/* Lazy-loaded Map */}
            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] overflow-hidden rounded-lg border border-border bg-primary-50 flex flex-col items-center justify-center">
                {mapLoaded ? (
                  <iframe
                    title={`${activeSettings.centreName} Map`}
                    src={activeSettings.mapEmbedUrl}
                    loading="lazy"
                    className="h-full min-h-[360px] w-full border-0"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="p-[var(--space-8)] text-center space-y-[var(--space-4)]">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-pill bg-surface text-primary-500">
                      <MapPin size={22} aria-hidden="true" />
                    </div>
                    <p className="ds-body text-text-muted max-w-xs mx-auto">
                      {t.location.mapPlaceholder}
                    </p>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setMapLoaded(true)}
                    >
                      {t.location.loadMapCta}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 13. CTA BANNER */}
        <section id="book" className="ds-container pb-[var(--space-16)]">
          <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-navy via-primary-900 to-primary-800 px-[var(--space-6)] py-[var(--space-12)] sm:px-[var(--space-12)] sm:py-[var(--space-16)] text-surface">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[var(--color-overlay)]"
            />
            <div className="relative z-10 mx-auto max-w-2xl text-center space-y-[var(--space-4)]">
              <Heading as="h2" variant="h2" tone="inverted">
                {t.ctaBanner.heading}
              </Heading>
              <Text variant="body" tone="inverted-muted">
                {t.ctaBanner.subtext}
              </Text>
              <div className="pt-[var(--space-2)]">
                <ButtonLink variant="secondary" size="lg" href={activeSettings.phoneHref}>
                  {t.ctaBanner.button}
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 14. FOOTER */}
      <div className="ds-container pb-[var(--space-8)]">
        <Footer
          {...getRealFooterProps(t, {
            services: allServices,
            locale,
            settings: activeSettings,
          })}
          languageToggleLabel={t.nav.languageToggle}
          onToggleLocale={toggleLocale}
        />
      </div>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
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
