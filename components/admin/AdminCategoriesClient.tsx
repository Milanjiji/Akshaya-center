"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, Edit, Plus, Trash2, X } from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  reorderCategoryAction,
  updateCategoryAction,
} from "@/app/actions/services";
import type { Category, Service } from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Feedback";

const ICON_OPTIONS = [
  { value: "FileText", label: "Document (FileText)" },
  { value: "IdCard", label: "ID Card (IdCard)" },
  { value: "Zap", label: "Electricity / Utility (Zap)" },
  { value: "HeartHandshake", label: "Welfare (HeartHandshake)" },
  { value: "GraduationCap", label: "Education (GraduationCap)" },
  { value: "Globe", label: "Travel / Other (Globe)" },
];

export function AdminCategoriesClient({
  categories,
  services,
}: {
  categories: Category[];
  services: Service[];
}) {
  const router = useRouter();

  const [newNameEn, setNewNameEn] = useState("");
  const [newNameMl, setNewNameMl] = useState("");
  const [newIcon, setNewIcon] = useState("FileText");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEn, setEditEn] = useState("");
  const [editMl, setEditMl] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameEn.trim() || busy) return;
    setBusy(true);
    const res = await createCategoryAction({
      name_en: newNameEn.trim(),
      name_ml: newNameMl.trim(),
      icon: newIcon,
    });
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Could not add category.");
      return;
    }
    setNewNameEn("");
    setNewNameMl("");
    setErrorMsg(null);
    router.refresh();
  };

  return (
    <AdminShell title="Categories">
      <div className="space-y-[var(--space-6)] max-w-4xl">
        {errorMsg && (
          <Alert
            variant="error"
            title="Action failed"
            description={errorMsg}
            onClose={() => setErrorMsg(null)}
          />
        )}

        <form
          onSubmit={handleAdd}
          className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]"
        >
          <h2 className="ds-h5 text-navy">Add New Category</h2>
          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-3">
            <Input
              label="Name (English)"
              required
              value={newNameEn}
              onChange={(e) => setNewNameEn(e.target.value)}
              placeholder="e.g. Certificates"
            />
            <Input
              label="Name (Malayalam)"
              value={newNameMl}
              onChange={(e) => setNewNameMl(e.target.value)}
              placeholder="e.g. സർട്ടിഫിക്കറ്റുകൾ"
            />
            <Select
              label="Icon"
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value)}
              options={ICON_OPTIONS}
            />
          </div>
          <Button type="submit" variant="primary" size="sm" disabled={busy}>
            <Plus size={15} aria-hidden="true" />
            <span>Add Category</span>
          </Button>
        </form>

        <div className="rounded-lg border border-border bg-surface divide-y divide-border">
          {categories.map((cat, idx) => {
            const count = services.filter((s) => s.category_id === cat.id).length;
            const isEditing = editingId === cat.id;

            return (
              <div
                key={cat.id}
                className="flex flex-col gap-3 p-[var(--space-4)] sm:flex-row sm:items-center sm:justify-between"
              >
                {isEditing ? (
                  <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                    <Input
                      aria-label="Edit English name"
                      value={editEn}
                      onChange={(e) => setEditEn(e.target.value)}
                    />
                    <Input
                      aria-label="Edit Malayalam name"
                      value={editMl}
                      onChange={(e) => setEditMl(e.target.value)}
                    />
                  </div>
                ) : (
                  <div>
                    <div className="ds-h5 text-navy">{cat.name_en}</div>
                    <div className="ds-caption text-text-muted">
                      {cat.name_ml || "—"} · {count} service{count === 1 ? "" : "s"}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-1.5">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        aria-label="Save category"
                        onClick={async () => {
                          if (editEn.trim()) {
                            await updateCategoryAction(cat.id, {
                              name_en: editEn.trim(),
                              name_ml: editMl.trim(),
                            });
                            router.refresh();
                          }
                          setEditingId(null);
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill bg-success text-surface cursor-pointer"
                      >
                        <Check size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Cancel edit"
                        onClick={() => setEditingId(null)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface text-navy cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        aria-label={`Move ${cat.name_en} up`}
                        disabled={idx === 0}
                        onClick={async () => {
                          await reorderCategoryAction(cat.id, "up");
                          router.refresh();
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface text-navy disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${cat.name_en} down`}
                        disabled={idx === categories.length - 1}
                        onClick={async () => {
                          await reorderCategoryAction(cat.id, "down");
                          router.refresh();
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface text-navy disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${cat.name_en}`}
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditEn(cat.name_en);
                          setEditMl(cat.name_ml);
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface text-navy hover:bg-primary-50 cursor-pointer"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${cat.name_en}`}
                        onClick={async () => {
                          const res = await deleteCategoryAction(cat.id);
                          if (!res.ok) {
                            setErrorMsg(res.error ?? "Cannot delete category.");
                          } else {
                            router.refresh();
                          }
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-error/30 bg-surface text-error hover:bg-error-bg cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AdminShell>
  );
}
