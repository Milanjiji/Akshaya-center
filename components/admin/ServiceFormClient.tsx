"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { saveServiceAction } from "@/app/actions/services";
import { slugify } from "@/lib/slug";
import { formatINR } from "@/lib/format";
import type {
  Category,
  DocumentFormat,
  ExtraField,
  ExtraFieldType,
  RequiredDocument,
  Service,
} from "@/types/models";
import { AdminShell } from "@/components/ui/AdminShell";
import { SectionBadge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Input,
  Select,
  Textarea,
  ToggleSwitch,
} from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Navigation";
import { Alert } from "@/components/ui/Feedback";
import { cn } from "@/lib/cn";

const ALL_FORMATS: DocumentFormat[] = ["pdf", "jpg", "png"];

function createEmptyDoc(initialId?: string): RequiredDocument {
  return {
    id: initialId ?? `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name_en: "",
    name_ml: "",
    description: "",
    is_mandatory: true,
    accepted_formats: ["pdf", "jpg", "png"],
    max_size_mb: 2,
  };
}

function createEmptyField(): ExtraField {
  return {
    id: `fld-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label_en: "",
    label_ml: "",
    type: "text",
    options: [],
    is_required: true,
  };
}

export function ServiceFormClient({
  categories,
  existing,
}: {
  categories: Category[];
  existing?: Service;
}) {
  const router = useRouter();

  const [mobileTab, setMobileTab] = useState("edit");
  const [descLangTab, setDescLangTab] = useState("en");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [nameEn, setNameEn] = useState(existing?.name_en ?? "");
  const [nameMl, setNameMl] = useState(existing?.name_ml ?? "");
  const [slug, setSlug] = useState(existing?.slug ?? "");
  const [slugManual, setSlugManual] = useState(Boolean(existing));
  const [categoryId, setCategoryId] = useState(
    existing?.category_id ?? categories[0]?.id ?? ""
  );
  const [shortDescEn, setShortDescEn] = useState(
    existing?.short_description_en ?? ""
  );
  const [shortDescMl, setShortDescMl] = useState(
    existing?.short_description_ml ?? ""
  );
  const [fullDescEn, setFullDescEn] = useState(
    existing?.full_description_en ?? ""
  );
  const [fullDescMl, setFullDescMl] = useState(
    existing?.full_description_ml ?? ""
  );
  const [processingTime, setProcessingTime] = useState(
    existing?.processing_time ?? "3–5 working days"
  );
  const [isActive, setIsActive] = useState(existing?.is_active ?? true);
  const [isPopular, setIsPopular] = useState(existing?.is_popular ?? false);

  const [govFee, setGovFee] = useState(
    String(existing?.fee.government_fee ?? 0)
  );
  const [serviceCharge, setServiceCharge] = useState(
    String(existing?.fee.service_charge ?? 50)
  );
  const [feeNote, setFeeNote] = useState(
    existing?.fee.note ?? "Sample fee — includes scanning & portal submission."
  );

  const [docs, setDocs] = useState<RequiredDocument[]>(
    existing?.required_documents.length
      ? existing.required_documents
      : [createEmptyDoc("doc-initial-1")]
  );
  const [fields, setFields] = useState<ExtraField[]>(
    existing?.extra_fields ?? []
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const govFeeNum = Math.max(0, Number(govFee) || 0);
  const srvChargeNum = Math.max(0, Number(serviceCharge) || 0);
  const totalFee = govFeeNum + srvChargeNum;

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const handleNameEnChange = (val: string) => {
    setDirty(true);
    setNameEn(val);
    if (!slugManual) {
      setSlug(slugify(val));
    }
  };

  const moveItem = <T,>(list: T[], idx: number, dir: "up" | "down"): T[] => {
    const target = dir === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= list.length) return list;
    const copy = [...list];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    return copy;
  };

  const validateAndSave = async (andPreview: boolean) => {
    if (saving) return;
    const nextErrors: Record<string, string> = {};
    if (!nameEn.trim()) nextErrors.name_en = "Service name (EN) is required.";
    if (!categoryId) nextErrors.category_id = "Please select a category.";
    if (govFee === "" || Number(govFee) < 0)
      nextErrors.government_fee = "Enter a valid government fee.";
    if (serviceCharge === "" || Number(serviceCharge) < 0)
      nextErrors.service_charge = "Enter a valid service charge.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    setSaveError(null);

    const cleanedDocs = docs.filter((d) => d.name_en.trim() !== "");
    const cleanedFields = fields.filter((f) => f.label_en.trim() !== "");

    const res = await saveServiceAction(
      {
        slug: slug.trim() || slugify(nameEn),
        name_en: nameEn.trim(),
        name_ml: nameMl.trim(),
        category_id: categoryId,
        short_description_en: shortDescEn.trim(),
        short_description_ml: shortDescMl.trim(),
        full_description_en: fullDescEn.trim(),
        full_description_ml: fullDescMl.trim(),
        processing_time: processingTime.trim() || "3–5 working days",
        government_fee: govFeeNum,
        service_charge: srvChargeNum,
        fee_note: feeNote.trim(),
        required_documents: cleanedDocs,
        extra_fields: cleanedFields,
        is_active: isActive,
        is_popular: isPopular,
      },
      existing?.id
    );

    setSaving(false);

    if (!res.ok) {
      setSaveError(res.error ?? "Could not save service.");
      return;
    }

    setDirty(false);
    router.push(
      andPreview && res.slug ? `/services/${res.slug}` : "/admin/services"
    );
    router.refresh();
  };

  const selectedCatName =
    categories.find((c) => c.id === categoryId)?.name_en ?? "Category";

  return (
    <AdminShell title={existing ? `Edit: ${existing.name_en}` : "Add New Service"}>
      <div className="space-y-[var(--space-6)]">
        {saveError && <Alert variant="error" title={saveError} />}

        <div className="xl:hidden">
          <Tabs
            items={[
              { id: "edit", label: "Edit Form" },
              { id: "preview", label: "Live Preview" },
            ]}
            activeId={mobileTab}
            onChange={setMobileTab}
          />
        </div>

        <div className="grid grid-cols-1 gap-[var(--space-8)] xl:grid-cols-12 xl:items-start">
          <div
            className={cn(
              "xl:col-span-7 space-y-[var(--space-6)]",
              mobileTab === "preview" && "hidden xl:block"
            )}
          >
            {/* Basic Info */}
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
              <h2 className="ds-h5 text-navy">Basic Information</h2>
              <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
                <Input
                  label="Service Name (English)"
                  required
                  value={nameEn}
                  onChange={(e) => handleNameEnChange(e.target.value)}
                  errorMessage={errors.name_en}
                />
                <Input
                  label="Service Name (Malayalam)"
                  value={nameMl}
                  onChange={(e) => {
                    setDirty(true);
                    setNameMl(e.target.value);
                  }}
                />
                <Input
                  label="URL Slug"
                  helperText="Auto-generated from English name"
                  value={slug}
                  onChange={(e) => {
                    setDirty(true);
                    setSlugManual(true);
                    setSlug(slugify(e.target.value));
                  }}
                />
                <Select
                  label="Category"
                  required
                  value={categoryId}
                  onChange={(e) => {
                    setDirty(true);
                    setCategoryId(e.target.value);
                  }}
                  options={categories.map((c) => ({
                    value: c.id,
                    label: c.name_en,
                  }))}
                  errorMessage={errors.category_id}
                />
                <Input
                  label="Processing Time"
                  value={processingTime}
                  onChange={(e) => {
                    setDirty(true);
                    setProcessingTime(e.target.value);
                  }}
                />
              </div>

              <div className="space-y-3 pt-2">
                <Tabs
                  items={[
                    { id: "en", label: "English Descriptions" },
                    { id: "ml", label: "Malayalam Descriptions" },
                  ]}
                  activeId={descLangTab}
                  onChange={setDescLangTab}
                />
                {descLangTab === "en" ? (
                  <div className="space-y-[var(--space-3)]">
                    <Input
                      label="Short Description (EN)"
                      value={shortDescEn}
                      onChange={(e) => {
                        setDirty(true);
                        setShortDescEn(e.target.value);
                      }}
                    />
                    <Textarea
                      label="Full Description (EN)"
                      rows={3}
                      value={fullDescEn}
                      onChange={(e) => {
                        setDirty(true);
                        setFullDescEn(e.target.value);
                      }}
                    />
                  </div>
                ) : (
                  <div className="space-y-[var(--space-3)]">
                    <Input
                      label="Short Description (ML)"
                      value={shortDescMl}
                      onChange={(e) => {
                        setDirty(true);
                        setShortDescMl(e.target.value);
                      }}
                    />
                    <Textarea
                      label="Full Description (ML)"
                      rows={3}
                      value={fullDescMl}
                      onChange={(e) => {
                        setDirty(true);
                        setFullDescMl(e.target.value);
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <ToggleSwitch
                  label="Active (visible on public site)"
                  checked={isActive}
                  onChange={(v) => {
                    setDirty(true);
                    setIsActive(v);
                  }}
                />
                <ToggleSwitch
                  label="Popular service"
                  checked={isPopular}
                  onChange={(v) => {
                    setDirty(true);
                    setIsPopular(v);
                  }}
                />
              </div>
            </section>

            {/* Fees */}
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
              <h2 className="ds-h5 text-navy">Fees (INR)</h2>
              <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-3">
                <Input
                  label="Government Fee (₹)"
                  type="number"
                  min={0}
                  value={govFee}
                  onChange={(e) => {
                    setDirty(true);
                    setGovFee(e.target.value);
                  }}
                  errorMessage={errors.government_fee}
                />
                <Input
                  label="Service Charge (₹)"
                  type="number"
                  min={0}
                  value={serviceCharge}
                  onChange={(e) => {
                    setDirty(true);
                    setServiceCharge(e.target.value);
                  }}
                  errorMessage={errors.service_charge}
                />
                <Input
                  label="Total (Auto)"
                  value={formatINR(totalFee)}
                  disabled
                />
              </div>
              <Input
                label="Fee Note"
                value={feeNote}
                onChange={(e) => {
                  setDirty(true);
                  setFeeNote(e.target.value);
                }}
              />
            </section>

            {/* Required Documents Builder */}
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="ds-h5 text-navy">Required Documents</h2>
                <Button
                  variant="outline-pill"
                  size="sm"
                  onClick={() => {
                    setDirty(true);
                    setDocs((prev) => [...prev, createEmptyDoc()]);
                  }}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add document</span>
                </Button>
              </div>

              <div className="space-y-[var(--space-4)]">
                {docs.map((doc, idx) => (
                  <div
                    key={doc.id}
                    className="rounded-md border border-border bg-surface-alt p-[var(--space-4)] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="ds-caption font-semibold text-navy">
                        Document #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Move document up"
                          disabled={idx === 0}
                          onClick={() => {
                            setDirty(true);
                            setDocs((d) => moveItem(d, idx, "up"));
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-border bg-surface text-navy disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label="Move document down"
                          disabled={idx === docs.length - 1}
                          onClick={() => {
                            setDirty(true);
                            setDocs((d) => moveItem(d, idx, "down"));
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-border bg-surface text-navy disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label="Remove document"
                          onClick={() => {
                            setDirty(true);
                            setDocs((d) => d.filter((item) => item.id !== doc.id));
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-error/30 bg-surface text-error cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        label="Document Name (EN)"
                        value={doc.name_en}
                        onChange={(e) => {
                          setDirty(true);
                          const val = e.target.value;
                          setDocs((list) =>
                            list.map((d) =>
                              d.id === doc.id ? { ...d, name_en: val } : d
                            )
                          );
                        }}
                      />
                      <Input
                        label="Document Name (ML)"
                        value={doc.name_ml}
                        onChange={(e) => {
                          setDirty(true);
                          const val = e.target.value;
                          setDocs((list) =>
                            list.map((d) =>
                              d.id === doc.id ? { ...d, name_ml: val } : d
                            )
                          );
                        }}
                      />
                      <Input
                        label="Helper Note"
                        placeholder="e.g. Front and back side"
                        value={doc.description}
                        onChange={(e) => {
                          setDirty(true);
                          const val = e.target.value;
                          setDocs((list) =>
                            list.map((d) =>
                              d.id === doc.id ? { ...d, description: val } : d
                            )
                          );
                        }}
                      />
                      <Input
                        label="Max Size (MB)"
                        type="number"
                        min={1}
                        max={20}
                        value={String(doc.max_size_mb)}
                        onChange={(e) => {
                          setDirty(true);
                          const val = Math.max(1, Number(e.target.value) || 1);
                          setDocs((list) =>
                            list.map((d) =>
                              d.id === doc.id ? { ...d, max_size_mb: val } : d
                            )
                          );
                        }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="ds-caption text-text-muted">Formats:</span>
                        {ALL_FORMATS.map((fmt) => {
                          const active = doc.accepted_formats.includes(fmt);
                          return (
                            <button
                              key={fmt}
                              type="button"
                              onClick={() => {
                                setDirty(true);
                                setDocs((list) =>
                                  list.map((d) => {
                                    if (d.id !== doc.id) return d;
                                    const next = active
                                      ? d.accepted_formats.filter((f) => f !== fmt)
                                      : [...d.accepted_formats, fmt];
                                    return {
                                      ...d,
                                      accepted_formats: next.length ? next : [fmt],
                                    };
                                  })
                                );
                              }}
                              className={cn(
                                "rounded-pill px-3 py-1 ds-caption font-semibold uppercase cursor-pointer border",
                                active
                                  ? "bg-navy text-surface border-navy"
                                  : "bg-surface text-text-muted border-border"
                              )}
                            >
                              {fmt}
                            </button>
                          );
                        })}
                      </div>
                      <ToggleSwitch
                        label="Mandatory"
                        checked={doc.is_mandatory}
                        onChange={(v) => {
                          setDirty(true);
                          setDocs((list) =>
                            list.map((d) =>
                              d.id === doc.id ? { ...d, is_mandatory: v } : d
                            )
                          );
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Extra Applicant Fields Builder */}
            <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="ds-h5 text-navy">Extra Applicant Fields</h2>
                <Button
                  variant="outline-pill"
                  size="sm"
                  onClick={() => {
                    setDirty(true);
                    setFields((prev) => [...prev, createEmptyField()]);
                  }}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add field</span>
                </Button>
              </div>

              {fields.length === 0 ? (
                <p className="ds-small text-text-muted">
                  No extra fields added. Click &ldquo;Add field&rdquo; if applicants must enter extra details.
                </p>
              ) : (
                <div className="space-y-[var(--space-4)]">
                  {fields.map((fld, idx) => (
                    <div
                      key={fld.id}
                      className="rounded-md border border-border bg-surface-alt p-[var(--space-4)] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="ds-caption font-semibold text-navy">
                          Field #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Move field up"
                            disabled={idx === 0}
                            onClick={() => {
                              setDirty(true);
                              setFields((f) => moveItem(f, idx, "up"));
                            }}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-border bg-surface text-navy disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label="Move field down"
                            disabled={idx === fields.length - 1}
                            onClick={() => {
                              setDirty(true);
                              setFields((f) => moveItem(f, idx, "down"));
                            }}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-border bg-surface text-navy disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label="Remove field"
                            onClick={() => {
                              setDirty(true);
                              setFields((f) => f.filter((item) => item.id !== fld.id));
                            }}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-error/30 bg-surface text-error cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Input
                          label="Label (EN)"
                          value={fld.label_en}
                          onChange={(e) => {
                            setDirty(true);
                            const val = e.target.value;
                            setFields((list) =>
                              list.map((f) =>
                                f.id === fld.id ? { ...f, label_en: val } : f
                              )
                            );
                          }}
                        />
                        <Input
                          label="Label (ML)"
                          value={fld.label_ml}
                          onChange={(e) => {
                            setDirty(true);
                            const val = e.target.value;
                            setFields((list) =>
                              list.map((f) =>
                                f.id === fld.id ? { ...f, label_ml: val } : f
                              )
                            );
                          }}
                        />
                        <Select
                          label="Field Type"
                          value={fld.type}
                          onChange={(e) => {
                            setDirty(true);
                            const val = e.target.value as ExtraFieldType;
                            setFields((list) =>
                              list.map((f) =>
                                f.id === fld.id ? { ...f, type: val } : f
                              )
                            );
                          }}
                          options={[
                            { value: "text", label: "Text" },
                            { value: "number", label: "Number" },
                            { value: "date", label: "Date" },
                            { value: "select", label: "Select Dropdown" },
                            { value: "textarea", label: "Textarea" },
                          ]}
                        />
                      </div>

                      {fld.type === "select" && (
                        <Input
                          label="Options (comma-separated)"
                          placeholder="Option 1, Option 2, Option 3"
                          value={(fld.options ?? []).join(", ")}
                          onChange={(e) => {
                            setDirty(true);
                            const opts = e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean);
                            setFields((list) =>
                              list.map((f) =>
                                f.id === fld.id ? { ...f, options: opts } : f
                              )
                            );
                          }}
                        />
                      )}

                      <ToggleSwitch
                        label="Required field"
                        checked={fld.is_required}
                        onChange={(v) => {
                          setDirty(true);
                          setFields((list) =>
                            list.map((f) =>
                              f.id === fld.id ? { ...f, is_required: v } : f
                            )
                          );
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                loading={saving}
                disabled={saving}
                onClick={() => validateAndSave(false)}
              >
                Save Service
              </Button>
              <Button
                variant="secondary"
                disabled={saving}
                onClick={() => validateAndSave(true)}
              >
                Save & Preview
              </Button>
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => {
                  if (dirty && !window.confirm("Discard unsaved changes?")) return;
                  router.push("/admin/services");
                }}
              >
                Cancel
              </Button>
            </div>
          </div>

          {/* LIVE PREVIEW PANEL */}
          <aside
            className={cn(
              "xl:col-span-5 xl:sticky xl:top-20 rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-6)]",
              mobileTab === "edit" && "hidden xl:block"
            )}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="ds-caption font-semibold text-primary-500 uppercase">
                Public Page Live Preview
              </span>
              <StatusBadge variant={isActive ? "success" : "warning"}>
                {isActive ? "Active" : "Hidden"}
              </StatusBadge>
            </div>

            <div className="rounded-md bg-primary-50 p-[var(--space-4)] space-y-2">
              <SectionBadge>{selectedCatName}</SectionBadge>
              <h3 className="ds-h4 text-navy">
                {nameEn.trim() || "Service Name"}
              </h3>
              <p className="ds-small text-text-muted">
                {shortDescEn.trim() || "Short description will appear here."}
              </p>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex justify-between ds-small text-text-muted">
                <span>Processing Time</span>
                <span className="font-semibold text-navy">{processingTime}</span>
              </div>
              <div className="flex justify-between ds-small text-text-muted">
                <span>Government Fee</span>
                <span>{formatINR(govFeeNum)}</span>
              </div>
              <div className="flex justify-between ds-small text-text-muted">
                <span>Service Charge</span>
                <span>{formatINR(srvChargeNum)}</span>
              </div>
              <div className="flex justify-between ds-h5 text-navy border-t border-border pt-2">
                <span>Total</span>
                <span>{formatINR(totalFee)}</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <h4 className="ds-small font-semibold text-navy">
                Documents Required ({docs.filter((d) => d.name_en.trim()).length})
              </h4>
              <ul className="space-y-2">
                {docs
                  .filter((d) => d.name_en.trim())
                  .map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center justify-between gap-2 ds-small"
                    >
                      <span className="text-text">{d.name_en}</span>
                      <StatusBadge variant={d.is_mandatory ? "warning" : "info"}>
                        {d.is_mandatory ? "Mandatory" : "Optional"}
                      </StatusBadge>
                    </li>
                  ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
