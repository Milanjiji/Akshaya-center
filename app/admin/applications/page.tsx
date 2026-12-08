"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  getApplications,
  getServices,
  useDataStore,
} from "@/lib/data-service";
import { formatIndiaDate } from "@/lib/format";
import { AdminShell } from "@/components/ui/AdminShell";
import {
  ApplicationStatus,
  ApplicationStatusBadge,
} from "@/components/ui/Badge";
import { Input, SearchBar, Select } from "@/components/ui/Input";
import { Pagination, Tabs } from "@/components/ui/Navigation";
import { EmptyState } from "@/components/ui/Feedback";

const STATUSES: Array<"All" | ApplicationStatus> = [
  "All",
  "Submitted",
  "Under Review",
  "Documents Needed",
  "Processing",
  "Completed",
  "Rejected",
];

const PAGE_SIZE = 8;

export default function AdminApplicationsPage() {
  useDataStore();
  const applications = getApplications();
  const services = getServices();
  const serviceMap = new Map(services.map((s) => [s.id, s]));

  const [statusTab, setStatusTab] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const tabItems = STATUSES.map((st) => {
    const count =
      st === "All"
        ? applications.length
        : applications.filter((a) => a.status === st).length;
    return { id: st, label: `${st} (${count})` };
  });

  const q = query.trim().toLowerCase();
  const filtered = applications.filter((app) => {
    if (statusTab !== "All" && app.status !== statusTab) return false;
    if (serviceFilter !== "all" && app.service_id !== serviceFilter) return false;
    const dateStr = app.created_at.slice(0, 10);
    if (dateFrom && dateStr < dateFrom) return false;
    if (dateTo && dateStr > dateTo) return false;
    if (!q) return true;
    return (
      app.reference_no.toLowerCase().includes(q) ||
      app.applicant.name.toLowerCase().includes(q) ||
      app.applicant.phone.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <AdminShell title="Applications">
      <div className="space-y-[var(--space-6)]">
        {/* Status Tabs with Counts */}
        <Tabs
          items={tabItems}
          activeId={statusTab}
          onChange={(id) => {
            setStatusTab(id);
            setPage(1);
          }}
          scrollable
        />

        {/* Filters */}
        <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-4">
          <SearchBar
            label="Search"
            placeholder="Ref no, name or phone"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
          <Select
            label="Service"
            value={serviceFilter}
            onChange={(e) => {
              setServiceFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Services" },
              ...services.map((s) => ({ value: s.id, label: s.name_en })),
            ]}
          />
          <Input
            label="From Date"
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
          />
          <Input
            label="To Date"
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {paginated.length === 0 ? (
          <EmptyState
            title="No applications match"
            description="Try clearing your search or date filters."
          />
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {paginated.map((app) => (
                <Link
                  key={app.id}
                  href={`/admin/applications/${app.id}`}
                  className="block rounded-md border border-border bg-surface p-4 space-y-2 hover:border-primary-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="ds-small font-semibold text-primary-600">
                      {app.reference_no}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <div className="ds-h5 text-navy">{app.applicant.name}</div>
                  <div className="ds-caption text-text-muted">
                    {serviceMap.get(app.service_id)?.name_en ?? "Service"} ·{" "}
                    {app.applicant.phone} · {formatIndiaDate(app.created_at)}
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block rounded-lg border border-border bg-surface overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-primary-50/60">
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Ref No</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Applicant</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Phone</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Service</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Submitted</th>
                    <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((app, idx) => (
                    <tr
                      key={app.id}
                      className={`border-b border-border last:border-b-0 hover:bg-primary-50/30 ${
                        idx % 2 === 1 ? "bg-surface-alt/60" : ""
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
                        {app.applicant.name}
                      </td>
                      <td className="px-4 py-3.5 ds-small text-text-muted">
                        {app.applicant.phone}
                      </td>
                      <td className="px-4 py-3.5 ds-small text-text-muted">
                        {serviceMap.get(app.service_id)?.name_en ?? "—"}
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

            <div className="flex justify-center pt-2">
              <Pagination
                totalPages={totalPages}
                currentPage={safePage}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
