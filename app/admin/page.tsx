"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, ArrowRight } from "lucide-react";
import {
  getApplications,
  getServices,
  useDataStore,
} from "@/lib/data-service";
import { formatIndiaDate } from "@/lib/format";
import { AdminShell } from "@/components/ui/AdminShell";
import { ApplicationStatusBadge } from "@/components/ui/Badge";
import { StatBlock } from "@/components/ui/Card";

export default function AdminDashboardPage() {
  useDataStore();
  const applications = getApplications();
  const services = getServices();
  const serviceMap = new Map(services.map((s) => [s.id, s]));

  const [todayStr, setTodayStr] = useState("");

  useEffect(() => {
    const t = window.setTimeout(() => {
      setTodayStr(new Date().toISOString().slice(0, 10));
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const newToday = todayStr
    ? applications.filter((a) => a.created_at.startsWith(todayStr)).length
    : 0;
  const underReview = applications.filter(
    (a) => a.status === "Under Review"
  ).length;
  const docsNeeded = applications.filter(
    (a) => a.status === "Documents Needed"
  ).length;
  const completedMonth = applications.filter(
    (a) => a.status === "Completed"
  ).length;

  const recent = applications.slice(0, 6);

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
        {/* Stat Cards */}
        <section className="grid grid-cols-2 gap-[var(--space-4)] md:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(applications.length)}
              title="Total applications"
              description="All recorded requests"
            />
          </div>
          <div className="rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(newToday)}
              title="New today"
              description="Submitted today"
            />
          </div>
          <div className="rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(underReview)}
              title="Under review"
              description="Being verified"
            />
          </div>
          <div className="rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(docsNeeded)}
              title="Documents needed"
              description="Awaiting applicant"
            />
          </div>
          <div className="col-span-2 md:col-span-1 rounded-md border border-border bg-surface p-[var(--space-4)]">
            <StatBlock
              value={String(completedMonth)}
              title="Completed"
              description="This month"
            />
          </div>
        </section>

        {/* Quick Actions */}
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

        {/* Recent Applications */}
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
                </tr>
              </thead>
              <tbody>
                {recent.map((app, idx) => (
                  <tr
                    key={app.id}
                    className={`border-b border-border last:border-b-0 hover:bg-primary-50/30 ${
                      idx % 2 === 1 ? "bg-surface-alt/60" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5 ds-small font-semibold text-primary-600">
                      <Link href={`/admin/applications/${app.id}`} className="hover:underline">
                        {app.reference_no}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 ds-small text-text">{app.applicant.name}</td>
                    <td className="px-4 py-3.5 ds-small text-text-muted">
                      {serviceMap.get(app.service_id)?.name_en ?? "Unknown Service"}
                    </td>
                    <td className="px-4 py-3.5 ds-small text-text-muted">
                      {formatIndiaDate(app.created_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <ApplicationStatusBadge status={app.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
