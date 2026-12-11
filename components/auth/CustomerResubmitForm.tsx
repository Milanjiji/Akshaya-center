"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, FileText, Image as ImageIcon, UploadCloud, X } from "lucide-react";
import { createClient as createBrowserSupabase } from "@/lib/supabase/client";
import {
  getCustomerSignedDocumentUrlAction,
  resubmitApplicationAction,
} from "@/app/actions/applications";
import { DocumentLightbox } from "@/components/ui/DocumentLightbox";
import { compressImageIfNeeded } from "@/lib/image-compress";
import { formatFileSize } from "@/lib/format";
import type {
  ApplicationDocument,
  CenterSettings,
  CustomerApplication,
  ExtraField,
  RequiredDocument,
} from "@/types/models";
import { UpiPaymentCard } from "@/components/ui/UpiPaymentCard";
import { Button } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Typography";
import {
  FormField,
  Input,
  PhoneInput,
  Select,
  Textarea,
} from "@/components/ui/Input";
import { Alert } from "@/components/ui/Feedback";

function makeRandomSuffix(): string {
  return crypto.randomUUID().slice(0, 8);
}

interface ReplacementSlot {
  file: File;
  fileName: string;
  fileType: string;
  fileSize: number;
  previewUrl?: string;
}

const PAYMENT_SCREENSHOT_DOC_ID = "__payment_screenshot__";

export function CustomerResubmitForm({
  application,
  existingDocuments,
  extraFields,
  requiredDocuments,
  settings,
  onSuccess,
  onCancel,
}: {
  application: CustomerApplication;
  existingDocuments: ApplicationDocument[];
  extraFields: ExtraField[];
  requiredDocuments: RequiredDocument[];
  settings?: CenterSettings;
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState(application.applicant_name);
  const [phone, setPhone] = useState(
    application.applicant_phone.replace(/^\+91/, "")
  );
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(
    application.field_values ?? {}
  );
  const [replacements, setReplacements] = useState<
    Record<string, ReplacementSlot>
  >({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    doc: ApplicationDocument;
    signedUrl: string;
  } | null>(null);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);

  const handleViewExisting = async (doc: ApplicationDocument) => {
    setLoadingDocId(doc.id);
    const res = await getCustomerSignedDocumentUrlAction(
      application.id,
      doc.storage_path
    );
    setLoadingDocId(null);
    if (!res.ok || !res.url) {
      setErrorMsg(res.error ?? "Could not load file preview.");
      return;
    }
    setPreviewDoc({ doc, signedUrl: res.url });
  };

  const existingByReqDocId = new Map<string, ApplicationDocument>();
  existingDocuments
    .filter((d) => d.source !== "admin")
    .forEach((d) => {
    if (d.service_document_id) {
      existingByReqDocId.set(d.service_document_id, d);
    } else if (d.document_name_snapshot === "Payment Screenshot") {
      existingByReqDocId.set(PAYMENT_SCREENSHOT_DOC_ID, d);
    }
  });

  const showUpiPayment = Boolean(
    settings?.upiId?.trim() && application.fee_snapshot > 0
  );
  const hasPaymentSlot =
    showUpiPayment || existingByReqDocId.has(PAYMENT_SCREENSHOT_DOC_ID);

  const allRequiredDocuments: RequiredDocument[] = hasPaymentSlot
    ? [
        ...requiredDocuments,
        {
          id: PAYMENT_SCREENSHOT_DOC_ID,
          name_en: "Payment Screenshot",
          name_ml: "പേയ്‌മെന്റ് സ്ക്രീൻഷോട്ട്",
          description: "Screenshot of your UPI payment",
          is_mandatory: showUpiPayment,
          accepted_formats: ["jpg", "png", "pdf"],
          max_size_mb: 5,
          sort_order: 999,
        },
      ]
    : requiredDocuments;

  const handleFileSelect = (doc: RequiredDocument, file: File | undefined) => {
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
        [doc.id]: `File too large (${formatFileSize(file.size)}). Max ${doc.max_size_mb} MB.`,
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
    setReplacements((prev) => ({
      ...prev,
      [doc.id]: {
        file,
        fileName: file.name,
        fileType: file.type || ext,
        fileSize: file.size,
        previewUrl,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const supabase = createBrowserSupabase();
      const replacedDocumentIds: string[] = [];
      const newDocuments: Array<{
        serviceDocumentId: string | null;
        documentNameSnapshot: string;
        storagePath: string;
        fileName: string;
        mimeType: string;
        sizeBytes: number;
      }> = [];

      for (const [docId, slot] of Object.entries(replacements)) {
        const reqDoc = allRequiredDocuments.find((d) => d.id === docId);
        const existing = existingByReqDocId.get(docId);
        if (existing) replacedDocumentIds.push(existing.id);

        const processed = await compressImageIfNeeded(slot.file);
        const ext = processed.name.split(".").pop()?.toLowerCase() || "bin";
        const random = makeRandomSuffix();
        const safeDocPrefix =
          docId === PAYMENT_SCREENSHOT_DOC_ID ? "payment-screenshot" : docId;
        const path = `${application.user_id}/${application.id}/${safeDocPrefix}-${random}.${ext}`;

        const { error: upErr } = await supabase.storage
          .from("application-documents")
          .upload(path, processed, {
            contentType: processed.type || slot.fileType,
            upsert: false,
          });

        if (upErr) {
          setErrorMsg(`Failed to upload ${slot.fileName}. Please try again.`);
          setSubmitting(false);
          return;
        }

        newDocuments.push({
          serviceDocumentId:
            docId === PAYMENT_SCREENSHOT_DOC_ID ? null : docId,
          documentNameSnapshot: reqDoc?.name_en ?? slot.fileName,
          storagePath: path,
          fileName: slot.fileName,
          mimeType: processed.type || slot.fileType,
          sizeBytes: processed.size,
        });
      }

      const res = await resubmitApplicationAction({
        applicationId: application.id,
        applicantName: name,
        applicantPhone: phone,
        fieldValues,
        replacedDocumentIds,
        newDocuments,
      });

      if (!res.ok) {
        setErrorMsg(res.error ?? "Could not resubmit application.");
        setSubmitting(false);
        return;
      }

      onSuccess?.();
      router.refresh();
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-lg border-2 border-warning/50 bg-surface p-[var(--space-6)] space-y-[var(--space-6)]">
      <div>
        <Heading as="h2" variant="h4">
          Edit &amp; Resubmit Application
        </Heading>
        <p className="ds-small text-text-muted mt-1">
          Update any details or re-upload requested documents below, then resubmit for review.
        </p>
      </div>

      {errorMsg && <Alert variant="error" title={errorMsg} />}

      <form onSubmit={handleSubmit} className="space-y-[var(--space-6)]">
        <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <PhoneInput
            label="Mobile Number"
            inputMode="numeric"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        {extraFields.length > 0 && (
          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 border-t border-border pt-[var(--space-4)]">
            {extraFields.map((field) => {
              const val = fieldValues[field.id] ?? "";
              const onChangeVal = (v: string) =>
                setFieldValues((prev) => ({ ...prev, [field.id]: v }));

              if (field.type === "textarea") {
                return (
                  <div key={field.id} className="sm:col-span-2">
                    <Textarea
                      label={field.label_en}
                      required={field.is_required}
                      value={val}
                      onChange={(e) => onChangeVal(e.target.value)}
                    />
                  </div>
                );
              }
              if (field.type === "select") {
                return (
                  <Select
                    key={field.id}
                    label={field.label_en}
                    required={field.is_required}
                    value={val}
                    onChange={(e) => onChangeVal(e.target.value)}
                    options={(field.options ?? []).map((o) => ({
                      value: o,
                      label: o,
                    }))}
                  />
                );
              }
              return (
                <Input
                  key={field.id}
                  label={field.label_en}
                  type={field.type}
                  required={field.is_required}
                  value={val}
                  onChange={(e) => onChangeVal(e.target.value)}
                />
              );
            })}
          </div>
        )}

        {allRequiredDocuments.length > 0 && (
          <div className="space-y-[var(--space-4)] border-t border-border pt-[var(--space-4)]">
            <h3 className="ds-h5 text-navy">Re-upload / Update Documents</h3>
            {showUpiPayment && settings && (
              <UpiPaymentCard
                upiId={settings.upiId}
                payeeName={settings.upiPayeeName || settings.centreName}
                amount={application.fee_snapshot}
                serviceName={application.service_name_snapshot}
              />
            )}
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
              {allRequiredDocuments.map((doc) => {
                const replacement = replacements[doc.id];
                const existing = existingByReqDocId.get(doc.id);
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
                    label={doc.name_en}
                    helperText={
                      existing && !replacement
                        ? undefined
                        : `Accepted: ${doc.accepted_formats.join(", ").toUpperCase()} · Max ${doc.max_size_mb} MB`
                    }
                    errorMessage={uploadErrors[doc.id]}
                  >
                    {existing && !replacement && (
                      <div className="mb-1.5 flex items-center justify-between gap-2 rounded-sm bg-surface-alt px-3 py-1.5 border border-border">
                        <span className="ds-caption text-text-muted truncate">
                          Current: {existing.file_name}
                        </span>
                        <button
                          type="button"
                          disabled={loadingDocId === existing.id}
                          onClick={() => handleViewExisting(existing)}
                          className="inline-flex items-center gap-1 ds-caption font-semibold text-primary-600 hover:text-primary-700 shrink-0 cursor-pointer"
                        >
                          <Eye size={13} aria-hidden="true" />
                          <span>{loadingDocId === existing.id ? "Loading..." : "View"}</span>
                        </button>
                      </div>
                    )}
                    {replacement ? (
                      <div className="flex items-center justify-between gap-3 rounded-md border border-primary-200 bg-primary-50/50 p-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {replacement.previewUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={replacement.previewUrl}
                              alt={replacement.fileName}
                              className="h-11 w-11 rounded-sm object-cover shrink-0 border border-border"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-primary-100 text-primary-700 shrink-0">
                              <FileText size={18} aria-hidden="true" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="ds-small font-medium text-navy truncate">
                              {replacement.fileName}
                            </div>
                            <div className="ds-caption text-success font-medium">
                              New file ready ({formatFileSize(replacement.fileSize)})
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setReplacements((prev) => {
                              const next = { ...prev };
                              delete next[doc.id];
                              return next;
                            })
                          }
                          aria-label={`Cancel replacing ${doc.name_en}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-error cursor-pointer"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ) : (
                      <label className="flex min-h-12 items-center justify-between gap-3 rounded-md border border-dashed border-border-strong bg-surface px-4 py-2.5 cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-colors">
                        <span className="flex items-center gap-2 ds-small text-text-muted">
                          <UploadCloud size={16} className="text-primary-500 shrink-0" aria-hidden="true" />
                          <span>{existing ? "Replace file" : "Upload file"}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-pill bg-primary-50 px-3 py-1 ds-caption font-semibold text-primary-600">
                          <ImageIcon size={12} aria-hidden="true" />
                          <span>Browse</span>
                        </span>
                        <input
                          type="file"
                          accept={acceptAttr}
                          onChange={(e) => {
                            handleFileSelect(doc, e.target.files?.[0]);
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

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            disabled={submitting}
            className="w-full sm:w-auto justify-between sm:justify-center"
          >
            {submitting ? "Resubmitting..." : "Resubmit Application"}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={submitting}
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      {previewDoc && (
        <DocumentLightbox
          doc={previewDoc.doc}
          signedUrl={previewDoc.signedUrl}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </section>
  );
}
