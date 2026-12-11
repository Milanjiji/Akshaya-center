"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  FileText,
  Lock,
  MessageSquare,
  X,
} from "lucide-react";
import { DocumentLightbox } from "@/components/ui/DocumentLightbox";
import {
  getSignedDocumentUrlAction,
  updateApplicationStatusAction,
} from "@/app/actions/applications";
import { formatFileSize, formatIndiaDate, formatINR } from "@/lib/format";
import type {
  AdminApplication,
  ApplicationDocument,
  DbApplicationStatus,
  Service,
  StatusHistoryEntry,
} from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import { ApplicationStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FileUpload, Select, Textarea } from "@/components/ui/Input";
import { createClient as createBrowserSupabase } from "@/lib/supabase/client";
import { Alert, Toast } from "@/components/ui/Feedback";

const STATUS_OPTIONS: Array<{ value: DbApplicationStatus; label: string }> = [
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "documents_needed", label: "Documents Needed" },
  { value: "processing", label: "Processing" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
];

export function ApplicationDetailClient({
  application,
  documents,
  history,
  service,
}: {
  application: AdminApplication;
  documents: ApplicationDocument[];
  history: StatusHistoryEntry[];
  service: Service | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<DbApplicationStatus>(application.status);
  const [applicantNote, setApplicantNote] = useState(
    application.note_to_applicant ?? ""
  );
  const [internalNote, setInternalNote] = useState(
    application.internal_note ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [responseFiles, setResponseFiles] = useState<File[]>([]);
  const [responseFileError, setResponseFileError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const [previewDoc, setPreviewDoc] = useState<{
    doc: ApplicationDocument;
    signedUrl: string;
  } | null>(null);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);

  const fieldLabelMap = new Map(
    (service?.extra_fields ?? []).map((f) => [f.id, f.label_en])
  );

  const customerDocuments = documents.filter((d) => d.source !== "admin");
  const responseDocumentsByHistoryId = new Map<string, ApplicationDocument[]>();
  documents
    .filter((d) => d.source === "admin" && d.status_history_id)
    .forEach((d) => {
      const list = responseDocumentsByHistoryId.get(d.status_history_id!) ?? [];
      list.push(d);
      responseDocumentsByHistoryId.set(d.status_history_id!, list);
    });

  const handleViewDocument = async (doc: ApplicationDocument) => {
    setLoadingDocId(doc.id);
    const res = await getSignedDocumentUrlAction(doc.storage_path);
    setLoadingDocId(null);
    if (!res.ok || !res.url) {
      setSaveError(res.error ?? "Could not load document preview.");
      return;
    }
    setPreviewDoc({ doc, signedUrl: res.url });
  };

  const handleResponseFilesSelected = (files: File[]) => {
    const MAX_BYTES = 10 * 1024 * 1024;
    const oversized = files.find((f) => f.size > MAX_BYTES);
    if (oversized) {
      setResponseFileError(
        `File too large (${formatFileSize(oversized.size)}): ${oversized.name}. Maximum 10 MB per file.`
      );
      return;
    }
    setResponseFileError(null);
    setResponseFiles((prev) => [...prev, ...files]);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaveError(null);

    try {
      const attachments: Array<{
        storagePath: string;
        fileName: string;
        mimeType: string;
        sizeBytes: number;
      }> = [];

      if (responseFiles.length > 0) {
        const supabase = createBrowserSupabase();
        for (const file of responseFiles) {
          const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
          const random = crypto.randomUUID().slice(0, 8);
          const path = `${application.user_id}/${application.id}/responses/${random}.${ext}`;

          const { error: upErr } = await supabase.storage
            .from("application-documents")
            .upload(path, file, {
              contentType: file.type || "application/octet-stream",
              upsert: false,
            });

          if (upErr) {
            setSaveError(`Failed to upload ${file.name}. Please try again.`);
            setSaving(false);
            return;
          }

          attachments.push({
            storagePath: path,
            fileName: file.name,
            mimeType: file.type || "application/octet-stream",
            sizeBytes: file.size,
          });
        }
      }

      const res = await updateApplicationStatusAction({
        id: application.id,
        status,
        note_to_applicant: applicantNote,
        internal_note: internalNote,
        attachments,
      });
      setSaving(false);
      if (!res.ok) {
        setSaveError(res.error ?? "Could not update status.");
        return;
      }
      setResponseFiles([]);
      setResponseFileError(null);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 3000);
      router.refresh();
    } catch {
      setSaving(false);
      setSaveError("Something went wrong. Please try again.");
    }
  };

  return (
    <AdminShell
      title={application.reference_no}
      actions={
        <Link
          href="/admin/applications"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-border bg-surface px-3.5 ds-small font-medium text-navy hover:bg-primary-50"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back</span>
        </Link>
      }
    >
      <div className="space-y-[var(--space-6)]">
        {saveError && <Alert variant="error" title={saveError} />}

        {savedToast && (
          <div className="fixed bottom-6 right-6 z-50">
            <Toast
              variant="success"
              message="Application status updated"
              onClose={() => setSavedToast(false)}
            />
          </div>
        )}

        <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="ds-caption text-text-muted">
              Submitted{" "}
              {formatIndiaDate(application.submitted_at ?? application.created_at)} ·{" "}
              Fee {formatINR(application.fee_snapshot)}
            </div>
            <h2 className="ds-h3 text-navy">
              {application.service_name_snapshot} · {application.reference_no}
            </h2>
          </div>
          <ApplicationStatusBadge status={application.status} />
        </section>

        <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-[var(--space-6)]">
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-4">
              <h3 className="ds-h5 text-navy">Applicant Details</h3>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <dt className="ds-caption text-text-muted">Name</dt>
                  <dd className="ds-small font-semibold text-text">
                    {application.applicant_name}
                  </dd>
                </div>
                <div>
                  <dt className="ds-caption text-text-muted">Phone</dt>
                  <dd className="ds-small font-semibold text-primary-600">
                    <a href={`tel:${application.applicant_phone}`}>
                      {application.applicant_phone}
                    </a>
                  </dd>
                </div>
              </dl>

              {Object.keys(application.field_values ?? {}).length > 0 && (
                <div className="border-t border-border pt-4 space-y-3">
                  <h4 className="ds-small font-semibold text-navy">
                    Submitted Form Answers
                  </h4>
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {Object.entries(application.field_values).map(([k, v]) => (
                      <div key={k}>
                        <dt className="ds-caption text-text-muted">
                          {fieldLabelMap.get(k) ?? k}
                        </dt>
                        <dd className="ds-small font-medium text-text">
                          {v || "—"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </section>

            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-4">
              <h3 className="ds-h5 text-navy">
              Uploaded Documents ({customerDocuments.length})
            </h3>
              {customerDocuments.length === 0 ? (
                <p className="ds-small text-text-muted">No documents attached.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {customerDocuments.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-primary-50 text-primary-500 shrink-0">
                          <FileText size={18} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="ds-small font-medium text-navy truncate">
                            {doc.document_name_snapshot}
                          </div>
                          <div className="ds-caption text-text-muted truncate">
                            {doc.file_name} · {doc.mime_type} ·{" "}
                            {formatFileSize(doc.size_bytes)}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline-pill"
                        size="sm"
                        loading={loadingDocId === doc.id}
                        disabled={loadingDocId === doc.id}
                        onClick={() => handleViewDocument(doc)}
                      >
                        <Eye size={14} aria-hidden="true" />
                        <span>View</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-4">
              <h3 className="ds-h5 text-navy">Status Timeline</h3>
              {history.length === 0 ? (
                <p className="ds-small text-text-muted">No status updates yet.</p>
              ) : (
                <ol className="space-y-4 border-l-2 border-primary-100 pl-4">
                  {history.map((entry) => (
                    <li key={entry.id} className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <ApplicationStatusBadge status={entry.status} />
                        <span className="ds-caption text-text-muted">
                          {formatIndiaDate(entry.changed_at)}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="ds-small text-text">{entry.note}</p>
                      )}
                      {(responseDocumentsByHistoryId.get(entry.id) ?? []).map(
                        (doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface-alt px-3 py-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText
                                size={16}
                                className="text-primary-500 shrink-0"
                                aria-hidden="true"
                              />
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
                              type="button"
                              variant="outline-pill"
                              size="sm"
                              loading={loadingDocId === doc.id}
                              disabled={loadingDocId === doc.id}
                              onClick={() => handleViewDocument(doc)}
                            >
                              <Eye size={14} aria-hidden="true" />
                              <span>View</span>
                            </Button>
                          </div>
                        )
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleUpdate}
              className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)] sticky top-20"
            >
              <h3 className="ds-h5 text-navy">Update Status</h3>
              <div className="space-y-1.5">
                <span className="ds-caption font-medium text-text-muted">
                  Quick Status
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setStatus(opt.value)}
                        className={`rounded-pill px-3 py-1.5 ds-caption font-semibold border cursor-pointer transition-colors ${
                          active
                            ? "bg-navy text-surface border-navy"
                            : "bg-surface text-text-muted border-border hover:border-primary-300 hover:text-navy"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <Select
                label="Application Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as DbApplicationStatus)}
                options={STATUS_OPTIONS}
              />

              <div className="rounded-md border border-primary-200 bg-primary-50/50 p-3 space-y-2">
                <div className="flex items-center gap-1.5 ds-caption font-semibold text-primary-700">
                  <MessageSquare size={14} aria-hidden="true" />
                  <span>Visible to Applicant</span>
                </div>
                <Textarea
                  label="Note to applicant"
                  rows={3}
                  placeholder="Message shown to applicant..."
                  value={applicantNote}
                  onChange={(e) => setApplicantNote(e.target.value)}
                />
                <FileUpload
                  label="Attach files for applicant"
                  helperText="PDF or any file received from the department (max 10 MB each)"
                  accept=""
                  multiple
                  disabled={saving}
                  onFilesSelected={handleResponseFilesSelected}
                />
                {responseFileError && (
                  <p className="ds-caption text-error">{responseFileError}</p>
                )}
                {responseFiles.length > 0 && (
                  <ul className="space-y-1.5">
                    {responseFiles.map((file, index) => (
                      <li
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 py-2"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <FileText
                            size={15}
                            className="text-primary-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <span className="block ds-small font-medium text-navy truncate">
                              {file.name}
                            </span>
                            <span className="block ds-caption text-text-muted">
                              {formatFileSize(file.size)}
                            </span>
                          </span>
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${file.name}`}
                          disabled={saving}
                          onClick={() =>
                            setResponseFiles((prev) =>
                              prev.filter((_, i) => i !== index)
                            )
                          }
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-error cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-md border border-warning/30 bg-warning-bg/50 p-3 space-y-2">
                <div className="flex items-center gap-1.5 ds-caption font-semibold text-warning">
                  <Lock size={14} aria-hidden="true" />
                  <span>Staff Only (Internal)</span>
                </div>
                <Textarea
                  label="Internal note"
                  rows={3}
                  placeholder="Private staff notes..."
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={saving}
                disabled={saving}
                className="w-full justify-between"
              >
                Update Application
              </Button>
            </form>
          </div>
        </div>
      </div>

      {previewDoc && (
        <DocumentLightbox
          doc={previewDoc.doc}
          signedUrl={previewDoc.signedUrl}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </AdminShell>
  );
}
