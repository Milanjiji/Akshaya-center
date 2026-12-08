"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Edit, ExternalLink, Plus, Trash2 } from "lucide-react";
import {
  deleteServiceAction,
  duplicateServiceAction,
  toggleServiceFlagAction,
} from "@/app/actions/services";
import { formatINR, formatIndiaDate } from "@/lib/format";
import type { Category, Service } from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SearchBar, Select, ToggleSwitch } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Feedback";

export function AdminServicesClient({
  services,
  categories,
}: {
  services: Service[];
  categories: Category[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleteError, setDeleteError] = useState<{
    message: string;
    hasApplications?: boolean;
  } | null>(null);

  const catMap = new Map(categories.map((c) => [c.id, c]));

  const q = query.trim().toLowerCase();
  const filtered = services.filter((s) => {
    if (categoryFilter !== "all" && s.category_id !== categoryFilter) return false;
    if (statusFilter === "active" && !s.is_active) return false;
    if (statusFilter === "hidden" && s.is_active) return false;
    if (!q) return true;
    return (
      s.name_en.toLowerCase().includes(q) ||
      s.name_ml.toLowerCase().includes(q) ||
      s.slug.toLowerCase().includes(q)
    );
  });

  const handleToggle = async (
    id: string,
    field: "is_active" | "is_popular",
    val: boolean
  ) => {
    await toggleServiceFlagAction(id, field, val);
    router.refresh();
  };

  const handleDuplicate = async (id: string) => {
    await duplicateServiceAction(id);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteServiceAction(deleteTarget.id);
    if (!res.ok) {
      setDeleteError({
        message: res.error ?? "Could not delete service.",
        hasApplications: res.hasApplications,
      });
      return;
    }
    setDeleteTarget(null);
    setDeleteError(null);
    router.refresh();
  };

  return (
    <AdminShell
      title="Services"
      actions={
        <Link
          href="/admin/services/new"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-navy px-4 ds-small font-semibold text-surface hover:bg-navy-hover"
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add new service</span>
        </Link>
      }
    >
      <div className="space-y-[var(--space-6)]">
        <div className="grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-4">
          <div className="md:col-span-2">
            <SearchBar
              placeholder="Search services..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { value: "all", label: "All Categories" },
              ...categories.map((c) => ({ value: c.id, label: c.name_en })),
            ]}
          />
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "all", label: "All Statuses" },
              { value: "active", label: "Active Only" },
              { value: "hidden", label: "Hidden Only" },
            ]}
          />
        </div>

        {/* Mobile Cards */}
        <div className="space-y-[var(--space-3)] md:hidden">
          {filtered.map((srv) => (
            <div
              key={srv.id}
              className="rounded-md border border-border bg-surface p-[var(--space-4)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="ds-h5 text-navy">{srv.name_en}</div>
                  <div className="ds-caption text-text-muted">
                    {catMap.get(srv.category_id)?.name_en ?? "Uncategorized"} ·{" "}
                    {formatINR(srv.fee.total)} · {srv.required_documents.length} docs
                  </div>
                </div>
                <StatusBadge variant={srv.is_active ? "success" : "warning"}>
                  {srv.is_active ? "Active" : "Hidden"}
                </StatusBadge>
              </div>
              <div className="flex flex-wrap items-center gap-4 border-t border-border pt-3">
                <ToggleSwitch
                  label="Active"
                  checked={srv.is_active}
                  onChange={(val) => handleToggle(srv.id, "is_active", val)}
                />
                <ToggleSwitch
                  label="Popular"
                  checked={srv.is_popular}
                  onChange={(val) => handleToggle(srv.id, "is_popular", val)}
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/admin/services/${srv.id}/edit`}
                  className="inline-flex min-h-10 items-center gap-1 rounded-pill border border-border bg-surface px-3 ds-caption font-semibold text-navy"
                >
                  <Edit size={14} /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDuplicate(srv.id)}
                  className="inline-flex min-h-10 items-center gap-1 rounded-pill border border-border bg-surface px-3 ds-caption font-semibold text-navy cursor-pointer"
                >
                  <Copy size={14} /> Duplicate
                </button>
                <Link
                  href={`/services/${srv.slug}`}
                  className="inline-flex min-h-10 items-center gap-1 rounded-pill border border-border bg-surface px-3 ds-caption font-semibold text-primary-600"
                >
                  <ExternalLink size={14} /> Preview
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteTarget(srv);
                  }}
                  className="inline-flex min-h-10 items-center gap-1 rounded-pill border border-error/30 bg-error-bg px-3 ds-caption font-semibold text-error cursor-pointer"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-lg border border-border bg-surface overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-primary-50/60">
                <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Service</th>
                <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Category</th>
                <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Total Fee</th>
                <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Docs</th>
                <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Active</th>
                <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Popular</th>
                <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase">Updated</th>
                <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((srv, idx) => (
                <tr
                  key={srv.id}
                  className={`border-b border-border last:border-b-0 ${
                    idx % 2 === 1 ? "bg-surface-alt/60" : ""
                  }`}
                >
                  <td className="px-4 py-3.5">
                    <div className="ds-small font-semibold text-navy">{srv.name_en}</div>
                    <div className="ds-caption text-text-muted">/{srv.slug}</div>
                  </td>
                  <td className="px-4 py-3.5 ds-small text-text-muted">
                    {catMap.get(srv.category_id)?.name_en ?? "—"}
                  </td>
                  <td className="px-4 py-3.5 ds-small font-medium text-navy">
                    {formatINR(srv.fee.total)}
                  </td>
                  <td className="px-4 py-3.5 ds-small text-text-muted">
                    {srv.required_documents.length}
                  </td>
                  <td className="px-4 py-3.5">
                    <ToggleSwitch
                      label=""
                      checked={srv.is_active}
                      onChange={(val) => handleToggle(srv.id, "is_active", val)}
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <ToggleSwitch
                      label=""
                      checked={srv.is_popular}
                      onChange={(val) => handleToggle(srv.id, "is_popular", val)}
                    />
                  </td>
                  <td className="px-4 py-3.5 ds-caption text-text-muted">
                    {formatIndiaDate(srv.updated_at)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/services/${srv.id}/edit`}
                        aria-label={`Edit ${srv.name_en}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface text-navy hover:bg-primary-50"
                      >
                        <Edit size={15} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(srv.id)}
                        aria-label={`Duplicate ${srv.name_en}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface text-navy hover:bg-primary-50 cursor-pointer"
                      >
                        <Copy size={15} />
                      </button>
                      <Link
                        href={`/services/${srv.slug}`}
                        aria-label={`Preview ${srv.name_en}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface text-primary-600 hover:bg-primary-50"
                      >
                        <ExternalLink size={15} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleteTarget(srv);
                        }}
                        aria-label={`Delete ${srv.name_en}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-error/30 bg-surface text-error hover:bg-error-bg cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        title="Delete Service"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDeleteTarget(null);
                setDeleteError(null);
              }}
            >
              Cancel
            </Button>
            {deleteError?.hasApplications && deleteTarget ? (
              <Button
                variant="primary"
                size="sm"
                onClick={async () => {
                  await handleToggle(deleteTarget.id, "is_active", false);
                  setDeleteTarget(null);
                  setDeleteError(null);
                }}
              >
                Hide Instead
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={handleDelete}>
                Confirm Delete
              </Button>
            )}
          </>
        }
      >
        {deleteError ? (
          <p className="ds-small text-error">{deleteError.message}</p>
        ) : (
          <p>
            Are you sure you want to delete{" "}
            <strong className="text-navy">{deleteTarget?.name_en}</strong>?
          </p>
        )}
      </Modal>
    </AdminShell>
  );
}
