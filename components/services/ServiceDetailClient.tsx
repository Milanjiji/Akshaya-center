"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Image as ImageIcon,
  Phone,
  RefreshCw,
  UploadCloud,
  X,
} from "lucide-react";
import { CENTRE_CONFIG } from "@/config/centre";
import { getRealFooterProps } from "@/config/footer";
import { Locale, TRANSLATIONS } from "@/config/translations";
import { cn } from "@/lib/cn";
import { createClient as createBrowserSupabase } from "@/lib/supabase/client";
import {
  createDraftApplicationAction,
  submitApplicationAction,
} from "@/app/actions/applications";
import { compressImageIfNeeded } from "@/lib/image-compress";
import { formatFileSize, formatINR } from "@/lib/format";
import type { Category, RequiredDocument, Service } from "@/types/models";
import type { UserProfile } from "@/lib/auth/session.server";
import { SectionBadge, StatusBadge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import {
  Checkbox,
  FormField,
  Input,
  PhoneInput,
  Select,
  Textarea,
} from "@/components/ui/Input";
import { Alert, EmptyState, Spinner } from "@/components/ui/Feedback";
import { Accordion } from "@/components/ui/DataDisplay";
import {
  Breadcrumbs,
  Footer,
  MobileBottomBar,
  Navbar,
  NavItem,
} from "@/components/ui/Navigation";

interface SelectedFileSlot {
  file: File;
  fileName: string;
  fileType: string;
  fileSize: number;
  previewUrl?: string;
  uploadState: "pending" | "uploading" | "uploaded" | "error";
  storagePath?: string;
  uploadError?: string;
}

export function ServiceDetailClient({
  slug,
  service,
  category,
  initialUser = null,
  authSlot,
}: {
  slug: string;
  service: Service | null;
  category: Category | null;
  initialUser?: UserProfile | null;
  authSlot?: React.ReactNode;
}) {
  const [locale, setLocale] = useState<Locale>("en");
  const t = TRANSLATIONS[locale];
  const isMl = locale === "ml";
  const toggleLocale = () => setLocale((p) => (p === "en" ? "ml" : "en"));

  // Form state (prefilled from profile when logged in)
  const [name, setName] = useState(
    initialUser?.fullName || initialUser?.username || ""
  );
  const [phone, setPhone] = useState(
    initialUser?.phone ? initialUser.phone.replace(/^\+91/, "") : ""
  );
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [slots, setSlots] = useState<Record<string, SelectedFileSlot>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
  const [declaration, setDeclaration] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Sticky mobile "Apply now" visibility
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
    { label: t.nav.links.book, href: "/#book" },
    { label: t.nav.links.contact, href: "/#contact" },
  ];

  if (!service || !service.is_active) {
    return (
      <div className="min-h-screen bg-surface pb-24 md:pb-0">
        <header className="ds-container pt-[var(--space-4)] sm:pt-[var(--space-6)]">
          <Navbar
            brandName={CENTRE_CONFIG.centreName}
            brandSubtitle={CENTRE_CONFIG.centreSubtitle}
            items={navItems}
            ctaLabel={t.nav.cta}
            ctaHref="/#book"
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
            <ButtonLink variant="outline" href={CENTRE_CONFIG.phoneHref}>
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

  const handleFileChange = (doc: RequiredDocument, file: File | undefined) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const normalizedExt = ext === "jpeg" ? "jpg" : ext;
    if (!doc.accepted_formats.includes(normalizedExt as "pdf" | "jpg" | "png")) {
      setUploadErrors((prev) => ({
        ...prev,
        [doc.id]: `Unsupported format. Allowed: ${doc.accepted_formats.join(", ").toUpperCase()}`,
      }));
      return;
    }
    const maxBytes = doc.max_size_mb * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadErrors((prev) => ({
        ...prev,
        [doc.id]: `File too large (${formatFileSize(file.size)}). Max allowed: ${doc.max_size_mb} MB.`,
      }));
      return;
    }

    const previewUrl = file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : undefined;

    setUploadErrors((prev) => {
      const next = { ...prev };
      delete next[doc.id];
      return next;
    });
    setSlots((prev) => ({
      ...prev,
      [doc.id]: {
        file,
        fileName: file.name,
        fileType: file.type || ext,
        fileSize: file.size,
        previewUrl,
        uploadState: "pending",
      },
    }));
  };

  const removeSlot = (docId: string) => {
    setSlots((prev) => {
      const next = { ...prev };
      delete next[docId];
      return next;
    });
  };

  const uploadSingleFile = async (
    docId: string,
    slot: SelectedFileSlot,
    userId: string,
    applicationId: string
  ): Promise<{ ok: boolean; storagePath?: string; mimeType?: string; sizeBytes?: number }> => {
    setSlots((prev) => ({
      ...prev,
      [docId]: { ...prev[docId], uploadState: "uploading", uploadError: undefined },
    }));

    try {
      const processed = await compressImageIfNeeded(slot.file);
      const ext = processed.name.split(".").pop()?.toLowerCase() || "bin";
      const random = Math.random().toString(36).slice(2, 10);
      const path = `${userId}/${applicationId}/${docId}-${random}.${ext}`;

      const supabase = createBrowserSupabase();
      const { error } = await supabase.storage
        .from("application-documents")
        .upload(path, processed, {
          contentType: processed.type || slot.fileType,
          upsert: false,
        });

      if (error) {
        setSlots((prev) => ({
          ...prev,
          [docId]: {
            ...prev[docId],
            uploadState: "error",
            uploadError: "Upload failed. Please retry.",
          },
        }));
        return { ok: false };
      }

      setSlots((prev) => ({
        ...prev,
        [docId]: {
          ...prev[docId],
          uploadState: "uploaded",
          storagePath: path,
          fileSize: processed.size,
        },
      }));
      return {
        ok: true,
        storagePath: path,
        mimeType: processed.type || slot.fileType,
        sizeBytes: processed.size,
      };
    } catch {
      setSlots((prev) => ({
        ...prev,
        [docId]: {
          ...prev[docId],
          uploadState: "error",
          uploadError: "Upload failed. Please retry.",
        },
      }));
      return { ok: false };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = "Please enter your full name.";
    if (!phone.trim() || phone.replace(/\D/g, "").length < 10) {
      errors.phone = "Please enter a valid 10-digit mobile number.";
    }
    service.extra_fields.forEach((f) => {
      if (f.is_required && !(fieldValues[f.id] ?? "").trim()) {
        errors[`field_${f.id}`] = `${f.label_en} is required.`;
      }
    });
    service.required_documents.forEach((d) => {
      if (d.is_mandatory && !slots[d.id]) {
        errors[`doc_${d.id}`] = `Please upload ${d.name_en}.`;
      }
    });
    if (!declaration) {
      errors.declaration = "Please confirm the declaration to continue.";
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      // 1. Create draft application on server
      const draftRes = await createDraftApplicationAction({
        serviceId: service.id,
        applicantName: name.trim(),
        applicantPhone: phone.trim(),
        fieldValues,
      });

      if (!draftRes.ok || !draftRes.applicationId || !draftRes.userId) {
        setSubmitError(draftRes.error ?? "Could not start your application.");
        setSubmitting(false);
        return;
      }

      // 2. Upload each selected file directly to private Storage bucket
      const uploadedDocs: Array<{
        serviceDocumentId: string;
        documentNameSnapshot: string;
        storagePath: string;
        fileName: string;
        mimeType: string;
        sizeBytes: number;
      }> = [];

      for (const doc of service.required_documents) {
        const slot = slots[doc.id];
        if (!slot) continue;

        if (slot.uploadState === "uploaded" && slot.storagePath) {
          uploadedDocs.push({
            serviceDocumentId: doc.id,
            documentNameSnapshot: doc.name_en,
            storagePath: slot.storagePath,
            fileName: slot.fileName,
            mimeType: slot.fileType,
            sizeBytes: slot.fileSize,
          });
          continue;
        }

        const upRes = await uploadSingleFile(
          doc.id,
          slot,
          draftRes.userId,
          draftRes.applicationId
        );
        if (!upRes.ok || !upRes.storagePath) {
          setSubmitError("One or more files failed to upload. Please retry.");
          setSubmitting(false);
          return;
        }
        uploadedDocs.push({
          serviceDocumentId: doc.id,
          documentNameSnapshot: doc.name_en,
          storagePath: upRes.storagePath,
          fileName: slot.fileName,
          mimeType: upRes.mimeType ?? slot.fileType,
          sizeBytes: upRes.sizeBytes ?? slot.fileSize,
        });
      }

      // 3. Finalize submission on server
      const submitRes = await submitApplicationAction({
        applicationId: draftRes.applicationId,
        documents: uploadedDocs,
      });

      if (!submitRes.ok) {
        setSubmitError(submitRes.error ?? "Could not submit your application.");
        setSubmitting(false);
        return;
      }

      setSubmittedRef(submitRes.referenceNo ?? draftRes.referenceNo ?? "Submitted");
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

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
          brandName={CENTRE_CONFIG.centreName}
          brandSubtitle={CENTRE_CONFIG.centreSubtitle}
          items={navItems}
          ctaLabel={t.nav.cta}
          ctaHref="#apply-form"
          languageToggleLabel={t.nav.languageToggle}
          onToggleLocale={toggleLocale}
          authSlot={authSlot}
          authLabels={t.auth}
        />
      </header>

      <main className="ds-container py-[var(--space-8)] space-y-[var(--space-8)]">
        {/* a) Breadcrumb + Service Header */}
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

        {/* b) Summary Card + c) Documents Checklist */}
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

              <Alert
                variant="info"
                title="Payment is collected at the centre"
                description="No online payment is required when submitting this request."
              />
            </section>

            {/* d) Full Description */}
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-3)]">
              <h2 className="ds-h5 text-navy">About this service</h2>
              <Text variant="body" muted>
                {fullDesc}
              </Text>
            </section>
          </div>

          {/* c) Documents Required Checklist */}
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

        {/* e) APPLICATION FORM */}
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

          {!initialUser ? (
            <div className="rounded-lg bg-primary-50 border border-primary-200 p-[var(--space-6)] space-y-[var(--space-4)]">
              <Heading as="h3" variant="h4">
                {t.auth.applyAuthTitle}
              </Heading>
              <Text variant="body" muted>
                {t.auth.applyAuthDesc}
              </Text>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={`/login?next=${encodeURIComponent(`/services/${slug}`)}`}
                  className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-navy px-6 ds-small font-semibold text-surface"
                >
                  <span>{t.auth.login}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link
                  href={`/signup?next=${encodeURIComponent(`/services/${slug}`)}`}
                  className="inline-flex min-h-12 items-center rounded-pill border border-border-strong bg-surface px-6 ds-small font-semibold text-navy"
                >
                  {t.auth.signup}
                </Link>
              </div>
            </div>
          ) : submittedRef ? (
            <div className="rounded-lg bg-success-bg/60 border border-success/30 p-[var(--space-6)] sm:p-[var(--space-8)] space-y-[var(--space-4)]">
              <div className="flex items-center gap-3 text-success">
                <CheckCircle2 size={28} aria-hidden="true" />
                <h3 className="ds-h4 text-navy">Application Submitted</h3>
              </div>
              <p className="ds-body text-text">
                Your reference number is{" "}
                <strong className="font-bold text-navy">{submittedRef}</strong>.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/account"
                  className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-navy px-6 ds-small font-semibold text-surface"
                >
                  <span>View my applications</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubmittedRef(null);
                    setFieldValues({});
                    setSlots({});
                    setDeclaration(false);
                  }}
                >
                  Submit another application
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-[var(--space-6)]">
              {submitError && <Alert variant="error" title={submitError} />}

              <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
                <Input
                  label="Full Name"
                  placeholder="Enter your name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  errorMessage={formErrors.name}
                />
                <PhoneInput
                  label="Mobile Number"
                  placeholder="98765 43210"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  errorMessage={formErrors.phone}
                />
              </div>

              {service.extra_fields.length > 0 && (
                <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2 border-t border-border pt-[var(--space-6)]">
                  {service.extra_fields.map((field) => {
                    const label = isMl ? field.label_ml || field.label_en : field.label_en;
                    const val = fieldValues[field.id] ?? "";
                    const err = formErrors[`field_${field.id}`];
                    const onChangeVal = (v: string) =>
                      setFieldValues((prev) => ({ ...prev, [field.id]: v }));

                    if (field.type === "textarea") {
                      return (
                        <div key={field.id} className="md:col-span-2">
                          <Textarea
                            label={label}
                            required={field.is_required}
                            value={val}
                            onChange={(e) => onChangeVal(e.target.value)}
                            errorMessage={err}
                          />
                        </div>
                      );
                    }

                    if (field.type === "select") {
                      return (
                        <Select
                          key={field.id}
                          label={label}
                          required={field.is_required}
                          value={val}
                          onChange={(e) => onChangeVal(e.target.value)}
                          placeholder="Select option"
                          options={(field.options ?? []).map((o) => ({
                            value: o,
                            label: o,
                          }))}
                          errorMessage={err}
                        />
                      );
                    }

                    return (
                      <Input
                        key={field.id}
                        label={label}
                        type={field.type}
                        required={field.is_required}
                        value={val}
                        onChange={(e) => onChangeVal(e.target.value)}
                        errorMessage={err}
                      />
                    );
                  })}
                </div>
              )}

              {service.required_documents.length > 0 && (
                <div className="space-y-[var(--space-4)] border-t border-border pt-[var(--space-6)]">
                  <h3 className="ds-h5 text-navy">Upload Documents</h3>
                  <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
                    {service.required_documents.map((doc) => {
                      const slot = slots[doc.id];
                      const err =
                        uploadErrors[doc.id] ||
                        slot?.uploadError ||
                        formErrors[`doc_${doc.id}`];
                      const acceptAttr = doc.accepted_formats
                        .map((f) =>
                          f === "jpg"
                            ? ".jpg,.jpeg,image/jpeg"
                            : f === "png"
                            ? ".png,image/png"
                            : ".pdf,application/pdf"
                        )
                        .join(",");

                      return (
                        <FormField
                          key={doc.id}
                          label={`${isMl ? doc.name_ml || doc.name_en : doc.name_en} (${
                            doc.is_mandatory ? "Mandatory" : "Optional"
                          })`}
                          helperText={`Accepted: ${doc.accepted_formats.join(", ").toUpperCase()} · Max ${doc.max_size_mb} MB`}
                          errorMessage={err}
                          required={doc.is_mandatory}
                        >
                          {slot ? (
                            <div className="flex items-center justify-between gap-3 rounded-md border border-primary-200 bg-primary-50/50 p-3">
                              <div className="flex items-center gap-3 min-w-0">
                                {slot.previewUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={slot.previewUrl}
                                    alt={slot.fileName}
                                    className="h-12 w-12 rounded-sm object-cover shrink-0 border border-border"
                                  />
                                ) : (
                                  <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-primary-100 text-primary-700 shrink-0">
                                    <FileText size={20} aria-hidden="true" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="ds-small font-medium text-navy truncate">
                                    {slot.fileName}
                                  </div>
                                  <div className="ds-caption text-text-muted flex items-center gap-2">
                                    <span>{formatFileSize(slot.fileSize)}</span>
                                    {slot.uploadState === "uploading" && (
                                      <span className="inline-flex items-center gap-1 text-primary-600">
                                        <Spinner size={12} /> Uploading…
                                      </span>
                                    )}
                                    {slot.uploadState === "uploaded" && (
                                      <span className="text-success font-medium">Uploaded</span>
                                    )}
                                    {slot.uploadState === "error" && (
                                      <span className="text-error font-medium inline-flex items-center gap-1">
                                        <RefreshCw size={12} /> Failed
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => removeSlot(doc.id)}
                                aria-label={`Remove ${doc.name_en}`}
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-error hover:bg-error-bg cursor-pointer disabled:opacity-40"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ) : (
                            <label className="flex min-h-14 items-center justify-between gap-3 rounded-md border border-dashed border-border-strong bg-surface px-4 py-3 cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-colors">
                              <span className="flex items-center gap-2.5 ds-small text-text-muted">
                                <UploadCloud size={18} className="text-primary-500 shrink-0" aria-hidden="true" />
                                <span>Choose file or camera</span>
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-pill bg-primary-50 px-3 py-1 ds-caption font-semibold text-primary-600">
                                <ImageIcon size={13} aria-hidden="true" />
                                <span>Browse</span>
                              </span>
                              <input
                                type="file"
                                accept={acceptAttr}
                                onChange={(e) => {
                                  handleFileChange(doc, e.target.files?.[0]);
                                  e.target.value = "";
                                }}
                                className="sr-only"
                              />
                            </label>
                          )}
                        </FormField>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="border-t border-border pt-[var(--space-4)] space-y-2">
                <Checkbox
                  label="I confirm the information and documents are correct"
                  checked={declaration}
                  onChange={(e) => setDeclaration(e.target.checked)}
                />
                {formErrors.declaration && (
                  <p className="ds-caption text-error">{formErrors.declaration}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  disabled={submitting}
                  className="w-full sm:w-auto justify-between sm:justify-center"
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </Button>
              </div>
            </form>
          )}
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

      {!formInView && !submittedRef && (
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
          {...getRealFooterProps(t, { locale })}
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
