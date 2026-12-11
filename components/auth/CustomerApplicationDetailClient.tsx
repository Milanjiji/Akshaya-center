"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Edit, Eye, FileText } from "lucide-react";
import { getCustomerSignedDocumentUrlAction } from "@/app/actions/applications";
import { formatFileSize, formatIndiaDate, formatINR } from "@/lib/format";
import type {
  ApplicationDocument,
  CenterSettings,
  CustomerApplication,
  ExtraField,
  RequiredDocument,
  StatusHistoryEntry,
} from "@/types/models";
import { ApplicationStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import { Alert } from "@/components/ui/Feedback";
import { DocumentLightbox } from "@/components/ui/DocumentLightbox";
import { CustomerResubmitForm } from "./CustomerResubmitForm";

export function CustomerApplicationDetailClient({
  application,
  documents,
  history,
  extraFields,
  requiredDocuments,
  settings,
  initialEdit = false,
}: {
  application: CustomerApplication;
  documents: ApplicationDocument[];
  history: StatusHistoryEntry[];
  extraFields: ExtraField[];
  requiredDocuments: RequiredDocument[];
  settings?: CenterSettings;
  initialEdit?: boolean;
}) {
  const [editing, setEditing] = useState(initialEdit);
  const [previewDoc, setPreviewDoc] = useState<{
    doc: ApplicationDocument;
    signedUrl: string;
  } | null>(null);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);

  const canEdit =
    application.status !== "completed" && application.status !== "rejected";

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
    setDocError(null);
    const res = await getCustomerSignedDocumentUrlAction(
      application.id,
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
    <main className="ds-container py-[var(--space-8)] sm:py-[var(--space-12)] max-w-3xl space-y-[var(--space-6)]">
      <div>
        <Link
          href="/account"
          className="inline-flex min-h-10 items-center gap-1.5 ds-small font-medium text-text-muted hover:text-navy"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to My Applications</span>
        </Link>
      </div>

      <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="ds-caption text-text-muted">
            Submitted{" "}
            {formatIndiaDate(application.submitted_at ?? application.created_at)}
          </div>
          <Heading as="h1" variant="h3">
            {application.service_name_snapshot}
          </Heading>
          <Text variant="small" muted>
            Reference: {application.reference_no} · Fee:{" "}
            {formatINR(application.fee_snapshot)}
          </Text>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ApplicationStatusBadge status={application.status} />
          {canEdit && !editing && (
            <Button
              variant="outline-pill"
              size="sm"
              onClick={() => setEditing(true)}
            >
              <Edit size={14} aria-hidden="true" />
              <span>Edit Application</span>
            </Button>
          )}
        </div>
      </section>

      {application.note_to_applicant && (
        <section className="rounded-lg border border-warning/50 bg-warning-bg p-[var(--space-4)] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={20}
              className="text-warning shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <div className="ds-caption font-semibold text-warning">
                Message from Akshaya Center
              </div>
              <p className="ds-body font-medium text-navy">
                {application.note_to_applicant}
              </p>
            </div>
          </div>
          {canEdit && !editing && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setEditing(true)}
              className="shrink-0"
            >
              Edit &amp; Resubmit
            </Button>
          )}
        </section>
      )}

      {canEdit && editing && (
        <CustomerResubmitForm
          application={application}
          existingDocuments={customerDocuments}
          extraFields={extraFields}
          requiredDocuments={requiredDocuments}
          settings={settings}
          onSuccess={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      )}

      <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-4">
        <Heading as="h2" variant="h5">
          Applicant Details
        </Heading>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="ds-caption text-text-muted">Name</dt>
            <dd className="ds-small font-semibold text-text">
              {application.applicant_name}
            </dd>
          </div>
          <div>
            <dt className="ds-caption text-text-muted">Phone</dt>
            <dd className="ds-small font-semibold text-text">
              {application.applicant_phone}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-4">
        <Heading as="h2" variant="h5">
          Uploaded Documents
        </Heading>
        {docError && <Alert variant="error" title={docError} />}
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
                      {doc.file_name} · {formatFileSize(doc.size_bytes)}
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
        <Heading as="h2" variant="h5">
          Status Timeline
        </Heading>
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
                {entry.note && <p className="ds-small text-text">{entry.note}</p>}
                {(responseDocumentsByHistoryId.get(entry.id) ?? []).map((doc) => (
                  <div
                    key={doc.id}
                    className="mt-2 flex items-center justify-between gap-3 rounded-md border border-border bg-surface-alt px-3 py-2"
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
                ))}
              </li>
            ))}
          </ol>
        )}
      </section>

      {previewDoc && (
        <DocumentLightbox
          doc={previewDoc.doc}
          signedUrl={previewDoc.signedUrl}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </main>
  );
}
