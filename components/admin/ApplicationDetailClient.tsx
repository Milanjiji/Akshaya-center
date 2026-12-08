"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, FileText, Lock, MessageSquare } from "lucide-react";
import {
  getApplicationById,
  getServiceById,
  updateApplicationStatus,
  useDataStore,
} from "@/lib/data-service";
import { formatFileSize, formatIndiaDate } from "@/lib/format";
import type { ApplicationDocument } from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import {
  ApplicationStatus,
  ApplicationStatusBadge,
} from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select, Textarea } from "@/components/ui/Input";
import { EmptyState, Modal, Toast } from "@/components/ui/Feedback";

const STATUS_OPTIONS: Array<{ value: ApplicationStatus; label: string }> = [
  { value: "Submitted", label: "Submitted" },
  { value: "Under Review", label: "Under Review" },
  { value: "Documents Needed", label: "Documents Needed" },
  { value: "Processing", label: "Processing" },
  { value: "Completed", label: "Completed" },
  { value: "Rejected", label: "Rejected" },
];

export function ApplicationDetailClient({ id }: { id: string }) {
  useDataStore();
  const app = getApplicationById(id);
  const service = app ? getServiceById(app.service_id) : undefined;

  const [status, setStatus] = useState<ApplicationStatus>(
    app?.status ?? "Submitted"
  );
  const [applicantNote, setApplicantNote] = useState(
    app?.admin_note_to_applicant ?? ""
  );
  const [internalNote, setInternalNote] = useState(app?.internal_note ?? "");
  const [previewDoc, setPreviewDoc] = useState<ApplicationDocument | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  if (!app) {
    return (
      <AdminShell title="Application Not Found">
        <EmptyState
          title="Application not found"
          description="The requested application could not be found."
        />
      </AdminShell>
    );
  }

  const fieldLabelMap = new Map(
    (service?.extra_fields ?? []).map((f) => [f.id, f.label_en])
  );
  const docNameMap = new Map(
    (service?.required_documents ?? []).map((d) => [d.id, d.name_en])
  );

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateApplicationStatus(app.id, {
      status,
      admin_note_to_applicant: applicantNote,
      internal_note: internalNote,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <AdminShell
      title={app.reference_no}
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
              Submitted {formatIndiaDate(app.created_at)}
            </div>
            <h2 className="ds-h3 text-navy">
              {service?.name_en ?? "Service"} · {app.reference_no}
            </h2>
          </div>
          <ApplicationStatusBadge status={app.status} />
        </section>

        <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-[var(--space-6)]">
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-4">
              <h3 className="ds-h5 text-navy">Applicant Details</h3>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <dt className="ds-caption text-text-muted">Name</dt>
                  <dd className="ds-small font-semibold text-text">{app.applicant.name}</dd>
                </div>
                <div>
                  <dt className="ds-caption text-text-muted">Phone</dt>
                  <dd className="ds-small font-semibold text-primary-600">
                    <a href={`tel:${app.applicant.phone}`}>{app.applicant.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt className="ds-caption text-text-muted">Email</dt>
                  <dd className="ds-small text-text">{app.applicant.email || "—"}</dd>
                </div>
              </dl>

              {Object.keys(app.field_values).length > 0 && (
                <div className="border-t border-border pt-4 space-y-3">
                  <h4 className="ds-small font-semibold text-navy">Submitted Form Answers</h4>
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {Object.entries(app.field_values).map(([k, v]) => (
                      <div key={k}>
                        <dt className="ds-caption text-text-muted">
                          {fieldLabelMap.get(k) ?? k}
                        </dt>
                        <dd className="ds-small font-medium text-text">{v || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </section>

            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-4">
              <h3 className="ds-h5 text-navy">Uploaded Documents</h3>
              {app.documents.length === 0 ? (
                <p className="ds-small text-text-muted">No documents attached.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {app.documents.map((doc) => (
                    <li
                      key={doc.document_id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-primary-50 text-primary-500 shrink-0">
                          <FileText size={18} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="ds-small font-medium text-navy truncate">
                            {docNameMap.get(doc.document_id) ?? doc.file_name}
                          </div>
                          <div className="ds-caption text-text-muted truncate">
                            {doc.file_name} · {doc.file_type} · {formatFileSize(doc.file_size)}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline-pill"
                        size="sm"
                        onClick={() => setPreviewDoc(doc)}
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
              <ol className="space-y-4 border-l-2 border-primary-100 pl-4">
                {app.status_history.map((entry, idx) => (
                  <li key={idx} className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ApplicationStatusBadge status={entry.status} />
                      <span className="ds-caption text-text-muted">
                        {formatIndiaDate(entry.changed_at)} · {entry.changed_by}
                      </span>
                    </div>
                    <p className="ds-small text-text">{entry.note}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleUpdate}
              className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)] sticky top-20"
            >
              <h3 className="ds-h5 text-navy">Update Status</h3>
              <Select
                label="Application Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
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

              <Button type="submit" variant="primary" className="w-full justify-between">
                Update Application
              </Button>
            </form>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.file_name ?? "Document Preview"}
        footer={
          <Button variant="primary" size="sm" onClick={() => setPreviewDoc(null)}>
            Close
          </Button>
        }
      >
        {previewDoc && (
          <div className="space-y-3">
            {previewDoc.preview_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewDoc.preview_url}
                alt={previewDoc.file_name}
                className="max-h-72 w-full rounded-md object-contain border border-border"
              />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-md border border-border bg-primary-50 p-8 text-center space-y-2">
                <FileText size={32} className="text-primary-500" aria-hidden="true" />
                <div className="ds-small font-semibold text-navy">
                  {previewDoc.file_name}
                </div>
                <div className="ds-caption text-text-muted">
                  Mock {previewDoc.file_type} preview ({formatFileSize(previewDoc.file_size)})
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </AdminShell>
  );
}
