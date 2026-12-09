"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Database,
  ExternalLink,
  Eye,
  FileText,
  HardDrive,
  Trash2,
  Users,
} from "lucide-react";
import { getSignedDocumentUrlAction } from "@/app/actions/applications";
import { deleteAttachmentsAction } from "@/app/actions/storage";
import { cn } from "@/lib/cn";
import { formatFileSize, formatIndiaDate } from "@/lib/format";
import type { AdminAttachmentItem, AdminStorageUsage } from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import { ApplicationStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DocumentLightbox } from "@/components/ui/DocumentLightbox";
import { Alert, EmptyState, Modal, Toast } from "@/components/ui/Feedback";
import { Checkbox, Input, SearchBar, Select } from "@/components/ui/Input";
import { Heading, Text } from "@/components/ui/Typography";

type AgeFilter = "all" | "1m" | "3m" | "6m" | "1y";
type StatusGroupFilter = "all" | "safe" | "draft" | "active";
type SortOption = "largest" | "oldest" | "newest";

function UsageMeterCard({
  title,
  icon,
  usedLabel,
  limitLabel,
  remainingLabel,
  percent,
  helperText,
}: {
  title: string;
  icon: React.ReactNode;
  usedLabel: string;
  limitLabel: string;
  remainingLabel: string;
  percent: number | null;
  helperText?: string;
}) {
  const clamped = percent === null ? 0 : Math.min(100, Math.max(0, percent));
  const isDanger = clamped >= 70;
  const isWarning = clamped >= 50 && clamped < 70;

  return (
    <div
      className={cn(
        "rounded-lg border bg-surface p-[var(--space-6)] space-y-3",
        isDanger ? "border-error/60" : "border-border"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-navy font-semibold ds-small">
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-sm",
              isDanger
                ? "bg-error-bg text-error"
                : "bg-primary-50 text-primary-600"
            )}
          >
            {icon}
          </span>
          <span>{title}</span>
        </div>
        {percent !== null && (
          <span
            className={cn(
              "rounded-pill px-2.5 py-0.5 ds-caption font-bold",
              isDanger
                ? "bg-error-bg text-error"
                : isWarning
                ? "bg-warning-bg text-warning"
                : "bg-primary-50 text-primary-700"
            )}
          >
            {percent.toFixed(1)}%
          </span>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="ds-h4 text-navy font-bold">{usedLabel}</span>
          <span className="ds-caption text-text-muted">of {limitLabel}</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-pill bg-primary-50">
          <div
            className={cn(
              "h-full rounded-pill transition-all",
              isDanger
                ? "bg-error"
                : isWarning
                ? "bg-warning"
                : "bg-primary-500"
            )}
            style={{ width: `${clamped}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between ds-caption text-text-muted">
          <span>{remainingLabel}</span>
        </div>
      </div>

      {helperText && (
        <p className="ds-caption text-text-muted pt-1 border-t border-border">
          {helperText}
        </p>
      )}
    </div>
  );
}

export function AdminLimitsClient({
  usage,
  attachments,
  nowMs,
}: {
  usage: AdminStorageUsage;
  attachments: AdminAttachmentItem[];
  nowMs: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Filters
  const [search, setSearch] = useState("");
  const [ageFilter, setAgeFilter] = useState<AgeFilter>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusGroupFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("largest");

  // Selection & Delete
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmDeleteIds, setConfirmDeleteIds] = useState<string[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Lightbox
  const [previewDoc, setPreviewDoc] = useState<{
    doc: AdminAttachmentItem;
    signedUrl: string;
  } | null>(null);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);

  const storagePct = (usage.storageBytesUsed / usage.storageLimitBytes) * 100;
  const dbPct =
    usage.dbBytesUsed !== null
      ? (usage.dbBytesUsed / usage.dbLimitBytes) * 100
      : null;
  const mauPct = (usage.mauCount / usage.mauLimit) * 100;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const dayMs = 24 * 60 * 60 * 1000;
    const ageCutoffMs =
      ageFilter === "1m"
        ? nowMs - 30 * dayMs
        : ageFilter === "3m"
        ? nowMs - 90 * dayMs
        : ageFilter === "6m"
        ? nowMs - 180 * dayMs
        : ageFilter === "1y"
        ? nowMs - 365 * dayMs
        : null;

    const fromMs = dateFrom ? Date.parse(`${dateFrom}T00:00:00`) : null;
    const toMs = dateTo ? Date.parse(`${dateTo}T23:59:59.999`) : null;

    const list = attachments.filter((item) => {
      if (q) {
        const hay = `${item.file_name} ${item.document_name_snapshot} ${item.application_reference_no} ${item.applicant_name} ${item.service_name_snapshot}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (statusFilter === "safe") {
        if (
          item.application_status !== "completed" &&
          item.application_status !== "rejected"
        ) {
          return false;
        }
      } else if (statusFilter === "draft") {
        if (item.application_status !== "draft") return false;
      } else if (statusFilter === "active") {
        if (
          item.application_status === "completed" ||
          item.application_status === "rejected" ||
          item.application_status === "draft"
        ) {
          return false;
        }
      }

      const uploadedMs = Date.parse(item.uploaded_at);
      if (ageCutoffMs !== null && uploadedMs > ageCutoffMs) {
        return false;
      }
      if (fromMs !== null && !Number.isNaN(fromMs) && uploadedMs < fromMs) {
        return false;
      }
      if (toMs !== null && !Number.isNaN(toMs) && uploadedMs > toMs) {
        return false;
      }

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === "largest") return b.size_bytes - a.size_bytes;
      if (sortBy === "oldest") {
        return Date.parse(a.uploaded_at) - Date.parse(b.uploaded_at);
      }
      return Date.parse(b.uploaded_at) - Date.parse(a.uploaded_at);
    });
    return sorted;
  }, [attachments, search, ageFilter, dateFrom, dateTo, statusFilter, sortBy, nowMs]);

  const filteredTotalBytes = useMemo(
    () => filtered.reduce((sum, item) => sum + item.size_bytes, 0),
    [filtered]
  );

  const selectedBytes = useMemo(
    () =>
      attachments
        .filter((a) => selectedIds.has(a.id))
        .reduce((sum, a) => sum + a.size_bytes, 0),
    [attachments, selectedIds]
  );

  const confirmDeleteBytes = useMemo(() => {
    if (!confirmDeleteIds) return 0;
    const set = new Set(confirmDeleteIds);
    return attachments
      .filter((a) => set.has(a.id))
      .reduce((sum, a) => sum + a.size_bytes, 0);
  }, [attachments, confirmDeleteIds]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllFiltered = () => {
    setSelectedIds(new Set(filtered.map((f) => f.id)));
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleViewDoc = async (doc: AdminAttachmentItem) => {
    setLoadingDocId(doc.id);
    const res = await getSignedDocumentUrlAction(doc.storage_path);
    setLoadingDocId(null);
    if (!res.ok || !res.url) {
      setErrorMsg(res.error ?? "Could not load file preview.");
      return;
    }
    setPreviewDoc({ doc, signedUrl: res.url });
  };

  const executeDelete = () => {
    if (!confirmDeleteIds || confirmDeleteIds.length === 0) return;
    setErrorMsg(null);
    const idsToDelete = confirmDeleteIds;
    startTransition(async () => {
      const res = await deleteAttachmentsAction(idsToDelete);
      if (!res.ok) {
        setErrorMsg(res.error ?? "Could not delete attachments.");
        setConfirmDeleteIds(null);
        return;
      }

      setConfirmDeleteIds(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        idsToDelete.forEach((id) => next.delete(id));
        return next;
      });
      setToastMsg(
        `Deleted ${res.deletedCount} file(s) · Freed ${formatFileSize(res.freedBytes ?? 0)}`
      );
      window.setTimeout(() => setToastMsg(null), 4000);
      router.refresh();
    });
  };

  const resetFilters = () => {
    setSearch("");
    setAgeFilter("all");
    setDateFrom("");
    setDateTo("");
    setStatusFilter("all");
    setSortBy("largest");
  };

  return (
    <AdminShell title="Storage & Limits">
      <div className="space-y-[var(--space-6)]">
        {toastMsg && (
          <div className="fixed bottom-6 right-6 z-50">
            <Toast
              variant="success"
              message={toastMsg}
              onClose={() => setToastMsg(null)}
            />
          </div>
        )}

        {usage.maxUsagePercent >= 70 && (
          <Alert
            variant="error"
            title={`Usage alert: ${usage.maxUsagePercent.toFixed(1)}% of a Supabase Free tier limit reached`}
            description="Consider deleting old or completed application attachments below to free up space."
          />
        )}

        {errorMsg && <Alert variant="error" title={errorMsg} />}

        {/* Usage Meters */}
        <div className="grid grid-cols-1 gap-[var(--space-4)] lg:grid-cols-3">
          <UsageMeterCard
            title="File Storage"
            icon={<HardDrive size={18} aria-hidden="true" />}
            usedLabel={formatFileSize(usage.storageBytesUsed)}
            limitLabel="1 GB"
            remainingLabel={`${formatFileSize(
              Math.max(0, usage.storageLimitBytes - usage.storageBytesUsed)
            )} remaining`}
            percent={storagePct}
            helperText={`${usage.tableCounts.documents} uploaded files in storage`}
          />

          <UsageMeterCard
            title="Database Size"
            icon={<Database size={18} aria-hidden="true" />}
            usedLabel={
              usage.dbBytesUsed !== null
                ? formatFileSize(usage.dbBytesUsed)
                : "Not enabled"
            }
            limitLabel="500 MB"
            remainingLabel={
              usage.dbBytesUsed !== null
                ? `${formatFileSize(
                    Math.max(0, usage.dbLimitBytes - usage.dbBytesUsed)
                  )} remaining`
                : "Run 20261209190000_db_usage_rpc.sql for exact MB"
            }
            percent={dbPct}
            helperText={`${usage.tableCounts.applications} applications · ${usage.tableCounts.services} services · ${usage.tableCounts.categories} categories`}
          />

          <UsageMeterCard
            title="Active Users (30d MAU)"
            icon={<Users size={18} aria-hidden="true" />}
            usedLabel={usage.mauCount.toLocaleString("en-IN")}
            limitLabel="50,000 MAU"
            remainingLabel={`${(usage.mauLimit - usage.mauCount).toLocaleString(
              "en-IN"
            )} remaining this month`}
            percent={mauPct}
            helperText={`${usage.totalUsers} total registered accounts`}
          />
        </div>

        {/* Bandwidth note */}
        <div className="rounded-lg border border-border bg-surface p-[var(--space-4)] flex flex-wrap items-center justify-between gap-3">
          <Text variant="small" muted>
            Supabase Free Plan also includes <strong>5 GB / month</strong>{" "}
            outbound bandwidth (egress). View exact monthly egress in Supabase
            Dashboard.
          </Text>
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border px-3.5 ds-caption font-semibold text-navy hover:bg-primary-50"
          >
            <span>Open Supabase Dashboard</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>

        {/* Attachments Manager */}
        <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-5)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Heading as="h2" variant="h4">
                All Uploaded Attachments ({filtered.length})
              </Heading>
              <Text variant="caption" muted>
                Showing {formatFileSize(filteredTotalBytes)} across{" "}
                {filtered.length} file(s)
              </Text>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {filtered.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={
                    selectedIds.size === filtered.length
                      ? clearSelection
                      : selectAllFiltered
                  }
                >
                  {selectedIds.size === filtered.length
                    ? "Clear Selection"
                    : `Select All Shown (${filtered.length})`}
                </Button>
              )}
              {selectedIds.size > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-error/40 text-error hover:bg-error-bg"
                  onClick={() => setConfirmDeleteIds(Array.from(selectedIds))}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>
                    Delete Selected ({selectedIds.size} ·{" "}
                    {formatFileSize(selectedBytes)})
                  </span>
                </Button>
              )}
            </div>
          </div>

          {/* Filter Grid */}
          <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-6">
            <div className="sm:col-span-2">
              <SearchBar
                label="Search files"
                placeholder="File name, ref no, or applicant..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              label="Age"
              value={ageFilter}
              onChange={(e) => setAgeFilter(e.target.value as AgeFilter)}
              options={[
                { value: "all", label: "All time" },
                { value: "1m", label: "Older than 1 month" },
                { value: "3m", label: "Older than 3 months" },
                { value: "6m", label: "Older than 6 months" },
                { value: "1y", label: "Older than 1 year" },
              ]}
            />

            <Select
              label="Application Status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as StatusGroupFilter)
              }
              options={[
                { value: "all", label: "All statuses" },
                { value: "safe", label: "Completed / Rejected" },
                { value: "draft", label: "Abandoned Drafts" },
                { value: "active", label: "Active / Pending" },
              ]}
            />

            <Select
              label="Sort by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              options={[
                { value: "largest", label: "Largest First" },
                { value: "oldest", label: "Oldest First" },
                { value: "newest", label: "Newest First" },
              ]}
            />

            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={resetFilters}
                className="w-full"
              >
                Reset
              </Button>
            </div>
          </div>

          {/* Date Added Range Filter */}
          <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Date Added (From)"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <Input
              label="Date Added (To)"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>

          {/* List */}
          {filtered.length === 0 ? (
            <EmptyState
              title="No matching attachments"
              description="Adjust your age, date added, or status filters."
            />
          ) : (
            <div className="divide-y divide-border rounded-md border border-border">
              {filtered.map((item) => {
                const checked = selectedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-3 p-[var(--space-4)] transition-colors",
                      checked && "bg-primary-50/50"
                    )}
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <Checkbox
                        label=""
                        checked={checked}
                        onChange={() => toggleSelect(item.id)}
                        aria-label={`Select ${item.file_name}`}
                      />
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-primary-50 text-primary-600">
                        <FileText size={18} aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="ds-small font-semibold text-navy truncate">
                            {item.document_name_snapshot}
                          </span>
                          <span className="ds-caption font-semibold text-primary-700">
                            {formatFileSize(item.size_bytes)}
                          </span>
                          <ApplicationStatusBadge
                            status={item.application_status}
                          />
                        </div>
                        <div className="ds-caption text-text-muted truncate">
                          {item.file_name} · Uploaded{" "}
                          {formatIndiaDate(item.uploaded_at)}
                        </div>
                        <div className="ds-caption text-text-muted truncate">
                          <Link
                            href={`/admin/applications/${item.application_id}`}
                            className="text-primary-600 font-medium hover:underline"
                          >
                            {item.application_reference_no}
                          </Link>{" "}
                          · {item.applicant_name} · {item.service_name_snapshot}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        loading={loadingDocId === item.id}
                        disabled={loadingDocId === item.id}
                        onClick={() => handleViewDoc(item)}
                      >
                        <Eye size={14} aria-hidden="true" />
                        <span>View</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-error/40 text-error hover:bg-error-bg"
                        disabled={isPending}
                        onClick={() => setConfirmDeleteIds([item.id])}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Confirm Delete Modal */}
      <Modal
        open={Boolean(confirmDeleteIds)}
        onClose={() => setConfirmDeleteIds(null)}
        title="Delete Attachments"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-md bg-error-bg p-3 text-error">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <p className="ds-small">
              Permanently delete{" "}
              <strong>{confirmDeleteIds?.length ?? 0} file(s)</strong> (
              <strong>{formatFileSize(confirmDeleteBytes)}</strong>) from
              Supabase Storage? Application records will stay intact, but these
              files cannot be recovered.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmDeleteIds(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              className="border-error/40 bg-error-bg text-error hover:bg-error/15"
              loading={isPending}
              onClick={executeDelete}
            >
              Delete Permanently
            </Button>
          </div>
        </div>
      </Modal>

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
