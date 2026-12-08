import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, FileText } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { getMyApplicationDetail } from "@/lib/data-service";
import { formatFileSize, formatIndiaDate, formatINR } from "@/lib/format";
import { ApplicationStatusBadge } from "@/components/ui/Badge";
import { Heading, Text } from "@/components/ui/Typography";
import { EmptyState } from "@/components/ui/Feedback";

async function CustomerApplicationDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const profile = await getCurrentUserWithProfile();
  if (!profile) {
    redirect("/login?next=/account");
  }

  const { id } = await params;
  const detail = await getMyApplicationDetail(id);

  if (!detail) {
    return (
      <main className="ds-container py-[var(--space-12)] max-w-2xl space-y-6">
        <EmptyState
          title="Application not found"
          description="This application does not exist or you do not have permission to view it."
        />
        <div className="flex justify-center">
          <Link
            href="/account"
            className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-navy px-5 ds-small font-semibold text-surface"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to My Applications</span>
          </Link>
        </div>
      </main>
    );
  }

  const { application, documents, history } = detail;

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
        <ApplicationStatusBadge status={application.status} />
      </section>

      {application.note_to_applicant && (
        <section className="rounded-lg border border-primary-200 bg-primary-50 p-[var(--space-4)] space-y-1">
          <div className="ds-caption font-semibold text-primary-700">
            Message from Akshaya Center
          </div>
          <p className="ds-body text-navy">{application.note_to_applicant}</p>
        </section>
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
        {documents.length === 0 ? (
          <p className="ds-small text-text-muted">No documents attached.</p>
        ) : (
          <ul className="divide-y divide-border">
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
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
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}

export default function CustomerApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <CustomerApplicationDetailLoader params={params} />
    </Suspense>
  );
}
