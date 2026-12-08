"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatIndiaDate } from "@/lib/format";
import type { AdminApplication, DbApplicationStatus, Service } from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import { ApplicationStatusBadge, StatusBadge } from "@/components/ui/Badge";
import { Input, SearchBar, Select } from "@/components/ui/Input";
import { Pagination, Tabs } from "@/components/ui/Navigation";
import { EmptyState } from "@/components/ui/Feedback";
import { AdminQuickStatusSelect } from "./AdminQuickStatusSelect";

const STATUS_TABS: Array<{ id: "all" | DbApplicationStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "submitted", label: "Submitted" },
  { id: "under_review", label: "Under Review" },
  { id: "documents_needed", label: "Documents Needed" },
  { id: "processing", label: "Processing" },
  { id: "completed", label: "Completed" },
  { id: "rejected", label: "Rejected" },
];

export function AdminApplicationsClient({
  rows,
  totalCount,
  statusCounts,
  services,
  filters,
  pageSize,
}: {
  rows: AdminApplication[];
  totalCount: number;
  statusCounts: Record<string, number>;
  services: Service[];
  filters: {
    status: string;
    serviceId: string;
    query: string;
    dateFrom: string;
    dateTo: string;
    page: number;
  };
  pageSize: number;
}) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(filters.query);

  const pushFilters = (patch: Partial<typeof filters>) => {
    const merged = { ...filters, ...patch };
    const sp = new URLSearchParams();
    if (merged.status && merged.status !== "all") sp.set("status", merged.status);
    if (merged.serviceId && merged.serviceId !== "all")
      sp.set("serviceId", merged.serviceId);
    if (merged.query.trim()) sp.set("query", merged.query.trim());
    if (merged.dateFrom) sp.set("dateFrom", merged.dateFrom);
    if (merged.dateTo) sp.set("dateTo", merged.dateTo);
    if (merged.page > 1) sp.set("page", String(merged.page));
    const qs = sp.toString();
    router.replace(qs ? `/admin/applications?${qs}` : "/admin/applications");
  };

  const tabItems = STATUS_TABS.map((t) => ({
    id: t.id,
    label: `${t.label} (${statusCounts[t.id] ?? 0})`,
  }));

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <AdminShell title="Applications">
      <div className="space-y-[var(--space-6)]">
        <Tabs
          items={tabItems}
          activeId={filters.status}
          onChange={(id) => pushFilters({ status: id, page: 1 })}
          scrollable
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushFilters({ query: searchText, page: 1 });
          }}
          className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-4"
        >
          <SearchBar
            label="Search"
            placeholder="Ref no, name or phone (Enter)"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Select
            label="Service"
            value={filters.serviceId}
            onChange={(e) => pushFilters({ serviceId: e.target.value, page: 1 })}
            options={[
              { value: "all", label: "All Services" },
              ...services.map((s) => ({ value: s.id, label: s.name_en })),
            ]}
          />
          <Input
            label="From Date"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => pushFilters({ dateFrom: e.target.value, page: 1 })}
          />
          <Input
            label="To Date"
            type="date"
            value={filters.dateTo}
            onChange={(e) => pushFilters({ dateTo: e.target.value, page: 1 })}
          />
        </form>

        {rows.length === 0 ? (
          <EmptyState
            title="No applications match"
            description="Try clearing your search or date filters."
          />
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {rows.map((app) => {
                const isNewPending = app.status === "submitted";
                return (
                  <div
                    key={app.id}
                    className={`rounded-md border p-4 space-y-3 ${
                      isNewPending
                        ? "border-warning bg-warning-bg/50"
                        : "border-border bg-surface"
                    }`}
                  >
                    <Link href={`/admin/applications/${app.id}`} className="block space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="ds-small font-semibold text-primary-600">
                          {app.reference_no}
                        </span>
                        {isNewPending ? (
                          <StatusBadge variant="warning">Pending (New)</StatusBadge>
                        ) : (
                          <ApplicationStatusBadge status={app.status} />
                        )}
                      </div>
                      <div className="ds-h5 text-navy">{app.applicant_name}</div>
                      <div className="ds-caption text-text-muted">
                        {app.service_name_snapshot} · {app.applicant_phone} ·{" "}
                        {formatIndiaDate(app.submitted_at ?? app.created_at)}
                      </div>
                    </Link>
                    <div className="pt-1 border-t border-border flex justify-end">
                      <AdminQuickStatusSelect
                        applicationId={app.id}
                        currentStatus={app.status}
                        noteToApplicant={app.note_to_applicant}
                        internalNote={app.internal_note}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block rounded-lg border border-border bg-surface overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-primary-50/60">
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Ref No</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Applicant</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Phone</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Service</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Submitted</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Status</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase text-right">Quick Update</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((app, idx) => {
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
                          <Link
                            href={`/admin/applications/${app.id}`}
                            className="hover:underline"
                          >
                            {app.reference_no}
                          </Link>
                        </td>
                        <td className="px-4 py-3.5 ds-small text-text">
                          {app.applicant_name}
                        </td>
                        <td className="px-4 py-3.5 ds-small text-text-muted">
                          {app.applicant_phone}
                        </td>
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
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-center pt-2">
              <Pagination
                totalPages={totalPages}
                currentPage={filters.page}
                onPageChange={(p) => pushFilters({ page: p })}
              />
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
