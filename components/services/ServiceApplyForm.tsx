"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  RefreshCw,
  UploadCloud,
  X,
} from "lucide-react";
import { createClient as createBrowserSupabase } from "@/lib/supabase/client";
import {
  createDraftApplicationAction,
  submitApplicationAction,
} from "@/app/actions/applications";
import { compressImageIfNeeded } from "@/lib/image-compress";
import { formatFileSize } from "@/lib/format";
import type { CenterSettings, RequiredDocument, Service } from "@/types/models";
import type { UserProfile } from "@/lib/auth/session.server";
import { Button } from "@/components/ui/Button";
import { UpiPaymentCard } from "@/components/ui/UpiPaymentCard";
import { Heading, Text } from "@/components/ui/Typography";
import {
  Checkbox,
  FormField,
  Input,
  PhoneInput,
  Select,
  Textarea,
} from "@/components/ui/Input";
import { Alert, Spinner } from "@/components/ui/Feedback";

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

const PAYMENT_SCREENSHOT_DOC_ID = "__payment_screenshot__";

export function ServiceApplyForm({
  slug,
  service,
  initialUser,
  settings,
}: {
  slug: string;
  service: Service;
  initialUser: UserProfile | null;
  settings?: CenterSettings;
}) {
  const requiresUpiPayment = Boolean(
    settings?.upiId?.trim() && service.fee.total > 0
  );

  const allUploadDocs: RequiredDocument[] = requiresUpiPayment
    ? [
        ...service.required_documents,
        {
          id: PAYMENT_SCREENSHOT_DOC_ID,
          name_en: "Payment Screenshot",
          name_ml: "പേയ്‌മെന്റ് സ്ക്രീൻഷോട്ട്",
          description: "Screenshot of your UPI payment",
          is_mandatory: true,
          accepted_formats: ["jpg", "png", "pdf"],
          max_size_mb: 5,
          sort_order: 999,
        },
      ]
    : service.required_documents;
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

  if (!initialUser) {
    return (
      <div className="rounded-lg bg-primary-50 border border-primary-200 p-[var(--space-6)] space-y-[var(--space-4)]">
        <Heading as="h3" variant="h4">
          Log in to submit your application
        </Heading>
        <Text variant="body" muted>
          Create an account or log in with your mobile number so your application is saved to your profile.
        </Text>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/login?next=${encodeURIComponent(`/services/${slug}`)}`}
            className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-navy px-6 ds-small font-semibold text-surface"
          >
            <span>Log in</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            href={`/signup?next=${encodeURIComponent(`/services/${slug}`)}`}
            className="inline-flex min-h-12 items-center rounded-pill border border-border-strong bg-surface px-6 ds-small font-semibold text-navy"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  if (submittedRef) {
    return (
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
    );
  }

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
      const safeDocPrefix =
        docId === PAYMENT_SCREENSHOT_DOC_ID ? "payment-screenshot" : docId;
      const path = `${userId}/${applicationId}/${safeDocPrefix}-${random}.${ext}`;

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
    allUploadDocs.forEach((d) => {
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

      const uploadedDocs: Array<{
        serviceDocumentId: string | null;
        documentNameSnapshot: string;
        storagePath: string;
        fileName: string;
        mimeType: string;
        sizeBytes: number;
      }> = [];

      for (const doc of allUploadDocs) {
        const slot = slots[doc.id];
        if (!slot) continue;
        const serviceDocId =
          doc.id === PAYMENT_SCREENSHOT_DOC_ID ? null : doc.id;

        if (slot.uploadState === "uploaded" && slot.storagePath) {
          uploadedDocs.push({
            serviceDocumentId: serviceDocId,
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
          serviceDocumentId: serviceDocId,
          documentNameSnapshot: doc.name_en,
          storagePath: upRes.storagePath,
          fileName: slot.fileName,
          mimeType: upRes.mimeType ?? slot.fileType,
          sizeBytes: upRes.sizeBytes ?? slot.fileSize,
        });
      }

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
            const val = fieldValues[field.id] ?? "";
            const err = formErrors[`field_${field.id}`];
            const onChangeVal = (v: string) =>
              setFieldValues((prev) => ({ ...prev, [field.id]: v }));

            if (field.type === "textarea") {
              return (
                <div key={field.id} className="md:col-span-2">
                  <Textarea
                    label={field.label_en}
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
                  label={field.label_en}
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
                label={field.label_en}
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

      {allUploadDocs.length > 0 && (
        <div className="space-y-[var(--space-4)] border-t border-border pt-[var(--space-6)]">
          <h3 className="ds-h5 text-navy">
            {requiresUpiPayment ? "Payment & Upload Documents" : "Upload Documents"}
          </h3>
          {requiresUpiPayment && settings && (
            <UpiPaymentCard
              upiId={settings.upiId}
              payeeName={settings.upiPayeeName || settings.centreName}
              amount={service.fee.total}
              serviceName={service.name_en}
            />
          )}
          <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
            {allUploadDocs.map((doc) => {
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
                  label={`${doc.name_en} (${doc.is_mandatory ? "Mandatory" : "Optional"})`}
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
  );
}
