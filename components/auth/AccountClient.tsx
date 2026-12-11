"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Edit,
  Eye,
  FileText,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { CENTRE_CONFIG } from "@/config/centre";
import { getRealFooterProps } from "@/config/footer";
import { Locale, TRANSLATIONS } from "@/config/translations";
import { logoutAction } from "@/app/actions/auth";
import type { UserProfile } from "@/lib/auth/session.server";
import type {
  ApplicationDocument,
  CenterSettings,
  CustomerApplicationListItem,
} from "@/types/models";
import { getCustomerSignedDocumentUrlAction } from "@/app/actions/applications";
import { maskIndianPhone } from "@/lib/auth/phone";
import { formatFileSize, formatIndiaDate, formatINR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { ApplicationStatusBadge, SectionBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import { Alert, EmptyState } from "@/components/ui/Feedback";
import { DocumentLightbox } from "@/components/ui/DocumentLightbox";
import { Footer, MobileBottomBar, Navbar } from "@/components/ui/Navigation";

export function AccountClient({
  profile,
  applications = [],
  settings,
}: {
  profile: UserProfile;
  applications?: CustomerApplicationListItem[];
  settings?: CenterSettings;
}) {
  const activeSettings = settings ?? CENTRE_CONFIG;
  const [locale, setLocale] = useState<Locale>("en");
  const [previewDoc, setPreviewDoc] = useState<{
    doc: ApplicationDocument;
    signedUrl: string;
  } | null>(null);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const t = TRANSLATIONS[locale];
  const isMl = locale === "ml";
  const toggleLocale = () => setLocale((p) => (p === "en" ? "ml" : "en"));

  const handleViewCentreDocument = async (doc: ApplicationDocument) => {
    setLoadingDocId(doc.id);
    setDocError(null);
    const res = await getCustomerSignedDocumentUrlAction(
      doc.application_id,
      doc.storage_path
    );
    setLoadingDocId(null);
    if (!res.ok || !res.url) {
      setDocError(res.error ?? "Could not load document preview.");
      return;
    }
    setPreviewDoc({ doc, signedUrl: res.url });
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
          items={[
            { label: t.nav.links.home, href: "/" },
            { label: t.nav.links.services, href: "/services" },
            { label: t.nav.links.contact, href: "/#contact" },
          ]}
          languageToggleLabel={t.nav.languageToggle}
          onToggleLocale={toggleLocale}
          user={{ username: profile.username, role: profile.role }}
          authLabels={t.auth}
        />
      </header>

      <main className="ds-container py-[var(--space-8)] sm:py-[var(--space-12)] space-y-[var(--space-8)]">
        <section className="rounded-lg bg-primary-50 p-[var(--space-6)] sm:p-[var(--space-8)] flex flex-col gap-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            {docError && (
              <div className="mb-4">
                <Alert variant="error" title={docError} />
              </div>
            )}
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

        <section className="space-y-[var(--space-4)]">
          <div className="flex items-center justify-between gap-3">
            <Heading as="h2" variant="h3">
              {t.auth.myApplications}
            </Heading>
            <Link
              href="/services"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-border-strong bg-surface px-4 ds-small font-semibold text-navy hover:bg-primary-50"
            >
              <span>{t.auth.browseServices}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {applications.length === 0 ? (
            <EmptyState
              title={t.auth.emptyApplicationsTitle}
              description={t.auth.emptyApplicationsDesc}
            />
          ) : (
            <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
              {applications.map((app) => {
                const canEdit =
                  app.status !== "completed" && app.status !== "rejected";
                return (
                  <div
                    key={app.id}
                    className="rounded-lg border border-border bg-surface p-[var(--space-6)] flex flex-col justify-between gap-[var(--space-4)]"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link
                          href={`/account/applications/${app.id}`}
                          className="ds-small font-semibold text-primary-600 hover:underline"
                        >
                          {app.reference_no}
                        </Link>
                        <ApplicationStatusBadge status={app.status} />
                      </div>

                      <div>
                        <Link href={`/account/applications/${app.id}`}>
                          <h3 className="ds-h5 text-navy hover:text-primary-600 transition-colors">
                            {app.service_name_snapshot}
                          </h3>
                        </Link>
                        <p className="ds-caption text-text-muted mt-0.5">
                          {formatIndiaDate(app.submitted_at ?? app.created_at)} ·{" "}
                          {formatINR(app.fee_snapshot)}
                        </p>
                      </div>

                      {app.note_to_applicant && (
                        <div className="flex items-start gap-2 rounded-sm border border-warning/50 bg-warning-bg px-3 py-2.5 ds-small font-medium text-navy">
                          <AlertCircle
                            size={16}
                            className="text-warning shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{app.note_to_applicant}</span>
                        </div>
                      )}

                      {(app.centre_documents?.length ?? 0) > 0 && (
                        <div className="rounded-sm border border-primary-200 bg-primary-50 px-3 py-2.5 space-y-2">
                          <div className="ds-caption font-semibold text-primary-700">
                            {isMl ? "കേന്ദ്രത്തിൽ നിന്നുള്ള രേഖകൾ" : "Documents from Akshaya Kendra"}
                          </div>
                          <ul className="space-y-2">
                            {app.centre_documents!.map((doc) => (
                              <li
                                key={doc.id}
                                className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface px-3 py-2"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary-50 text-primary-500">
                                    <FileText size={16} aria-hidden="true" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="ds-small font-medium text-navy truncate">
                                      {doc.file_name}
                                    </div>
                                    <div className="ds-caption text-text-muted">
                                      {formatFileSize(doc.size_bytes)}
                                    </div>
                                  </div>
                                </div>
                                <Button
                                  variant="outline-pill"
                                  size="sm"
                                  loading={loadingDocId === doc.id}
                                  disabled={loadingDocId === doc.id}
                                  onClick={() => handleViewCentreDocument(doc)}
                                >
                                  <Eye size={14} aria-hidden="true" />
                                  <span>View</span>
                                </Button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-[var(--space-3)]">
                      <Link
                        href={`/account/applications/${app.id}`}
                        className="inline-flex min-h-10 items-center gap-1.5 ds-small font-semibold text-primary-600 hover:text-primary-700"
                      >
                        <span>{isMl ? "വിശദാംശങ്ങൾ" : "View Details"}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      {canEdit && (
                        <Link
                          href={`/account/applications/${app.id}?edit=1`}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-border-strong bg-surface px-4 ds-small font-semibold text-navy hover:border-navy hover:bg-primary-50"
                        >
                          <Edit size={14} aria-hidden="true" />
                          <span>{isMl ? "തിരുത്തുക" : "Edit"}</span>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <div className="ds-container pb-[var(--space-8)]">
        <Footer
          {...getRealFooterProps(t, { locale, settings: activeSettings })}
          languageToggleLabel={t.nav.languageToggle}
          onToggleLocale={toggleLocale}
        />
      </div>

      {previewDoc && (
        <DocumentLightbox
          doc={previewDoc.doc}
          signedUrl={previewDoc.signedUrl}
          onClose={() => setPreviewDoc(null)}
        />
      )}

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
