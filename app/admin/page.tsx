import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Plus, ArrowRight } from "lucide-react";
import { getAdminDashboardStats } from "@/lib/data-service";
import { formatIndiaDate } from "@/lib/format";
import { AdminShell } from "@/components/ui/AdminShell";
import { ApplicationStatusBadge, StatusBadge } from "@/components/ui/Badge";
import { StatBlock } from "@/components/ui/Card";
import { AdminQuickStatusSelect } from "@/components/admin/AdminQuickStatusSelect";

async function AdminDashboardLoader() {
  await connection();
  const stats = await getAdminDashboardStats();

  return (
    <AdminShell
      title="Dashboard"
      actions={
        <Link
          href="/admin/services/new"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-navy px-4 ds-small font-semibold text-surface hover:bg-navy-hover"
        >
          <Plus size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Add new service</span>
        </Link>
      }
    >
      <div className="space-y-[var(--space-8)]">
        <section className="grid grid-cols-2 gap-[var(--space-4)] md:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(stats.total)}
              title="Total applications"
              description="All submitted requests"
            />
          </div>
          <div className="rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(stats.newToday)}
              title="New today"
              description="Submitted today"
            />
          </div>
          <div className="rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(stats.underReview)}
              title="Under review"
              description="Being verified"
            />
          </div>
          <div className="rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(stats.docsNeeded)}
              title="Documents needed"
              description="Awaiting applicant"
            />
          </div>
          <div className="col-span-2 md:col-span-1 rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(stats.completedMonth)}
              title="Completed"
              description="This month"
            />
          </div>
        </section>

        <section className="flex flex-wrap gap-[var(--space-3)]">
          <Link
            href="/admin/services/new"
            className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-navy px-5 ds-small font-semibold text-surface hover:bg-navy-hover"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add new service</span>
          </Link>
          <Link
            href="/admin/applications"
            className="inline-flex min-h-12 items-center gap-2 rounded-pill border border-border-strong bg-surface px-5 ds-small font-semibold text-navy hover:bg-primary-50"
          >
            <span>View all applications</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>

        <section className="rounded-lg border border-border bg-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-[var(--space-6)] py-[var(--space-4)]">
            <h2 className="ds-h5 text-navy">Recent Applications</h2>
            <Link
              href="/admin/applications"
              className="ds-small font-semibold text-primary-500 hover:text-primary-600"
            >
              View all
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-primary-50/60">
                  <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Reference</th>
                  <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Applicant</th>
                  <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Service</th>
                  <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Submitted</th>
                  <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Status</th>
                  <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase text-right">Quick Update</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center ds-small text-text-muted">
                      No applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  stats.recent.map((app, idx) => {
                    const isNewPending = app.status === "submitted";
                    return (
                      <tr
                        key={app.id}
                        className={`border-b border-border last:border-b-0 ${
                          isNewPending
                            ? "bg-warning-bg/60 border-l-4 border-l-warning"
                            : idx % 2 === 1
                            ? "bg-primary-50/25 hover:bg-primary-50/40"
                            : "bg-surface hover:bg-primary-50/40"
                        }`}
                      >
                        <td className="px-4 py-3.5 ds-small font-semibold text-primary-600">
                          <Link href={`/admin/applications/${app.id}`} className="hover:underline">
                            {app.reference_no}
                          </Link>
                        </td>
                        <td className="px-4 py-3.5 ds-small text-text">{app.applicant_name}</td>
                        <td className="px-4 py-3.5 ds-small text-text-muted">
                          {app.service_name_snapshot}
                        </td>
                        <td className="px-4 py-3.5 ds-small text-text-muted">
                          {formatIndiaDate(app.submitted_at ?? app.created_at)}
                        </td>
                        <td className="px-4 py-3.5">
                          {isNewPending ? (
                            <StatusBadge variant="warning">Pending (New)</StatusBadge>
                          ) : (
                            <ApplicationStatusBadge status={app.status} />
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <AdminQuickStatusSelect
                            applicationId={app.id}
                            currentStatus={app.status}
                            noteToApplicant={app.note_to_applicant}
                            internalNote={app.internal_note}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={null}>
      <AdminDashboardLoader />
    </Suspense>
  );
}
