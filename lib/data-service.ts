"use client";

import { useSyncExternalStore } from "react";
import type { ApplicationStatus } from "@/components/ui/Badge";
import {
  SEED_APPLICATIONS,
  SEED_CATEGORIES,
  SEED_SERVICES,
} from "@/data/mock-data";
import type {
  Application,
  ApplicationDocument,
  Category,
  Service,
} from "@/types/models";

interface StoreState {
  categories: Category[];
  services: Service[];
  applications: Application[];
}

let state: StoreState = {
  categories: [...SEED_CATEGORIES],
  services: [...SEED_SERVICES],
  applications: [...SEED_APPLICATIONS],
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): StoreState {
  return state;
}

export function useDataStore(): StoreState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/* --------------------------------------------------------------------------
   CATEGORIES
   -------------------------------------------------------------------------- */

export function getCategories(): Category[] {
  return [...state.categories].sort((a, b) => a.sort_order - b.sort_order);
}

export function createCategory(
  input: Omit<Category, "id" | "sort_order">
): Category {
  const maxOrder = state.categories.reduce(
    (max, c) => Math.max(max, c.sort_order),
    0
  );
  const created: Category = {
    ...input,
    id: `cat-${Date.now()}`,
    sort_order: maxOrder + 1,
  };
  state = { ...state, categories: [...state.categories, created] };
  emit();
  return created;
}

export function updateCategory(
  id: string,
  patch: Partial<Omit<Category, "id">>
): Category | null {
  const existing = state.categories.find((c) => c.id === id);
  if (!existing) return null;
  const updated = { ...existing, ...patch };
  state = {
    ...state,
    categories: state.categories.map((c) => (c.id === id ? updated : c)),
  };
  emit();
  return updated;
}

export function reorderCategories(id: string, direction: "up" | "down"): void {
  const sorted = getCategories();
  const idx = sorted.findIndex((c) => c.id === id);
  if (idx === -1) return;
  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= sorted.length) return;

  const swapped = [...sorted];
  const [moved] = swapped.splice(idx, 1);
  swapped.splice(targetIdx, 0, moved);

  const reindexed = swapped.map((cat, i) => ({ ...cat, sort_order: i + 1 }));
  state = { ...state, categories: reindexed };
  emit();
}

export function deleteCategory(id: string): { ok: boolean; error?: string } {
  const inUse = state.services.some((s) => s.category_id === id);
  if (inUse) {
    return {
      ok: false,
      error:
        "Cannot delete this category because one or more services still use it. Reassign or delete those services first.",
    };
  }
  state = {
    ...state,
    categories: state.categories.filter((c) => c.id !== id),
  };
  emit();
  return { ok: true };
}

/* --------------------------------------------------------------------------
   SERVICES
   -------------------------------------------------------------------------- */

export function getServices(opts?: { activeOnly?: boolean }): Service[] {
  const list = opts?.activeOnly
    ? state.services.filter((s) => s.is_active)
    : state.services;
  return [...list];
}

export function getServiceBySlug(slug: string): Service | undefined {
  return state.services.find((s) => s.slug === slug);
}

export function getServiceById(id: string): Service | undefined {
  return state.services.find((s) => s.id === id);
}

export function createService(
  input: Omit<Service, "id" | "created_at" | "updated_at">
): Service {
  const now = new Date().toISOString();
  const baseSlug = input.slug?.trim() || slugify(input.name_en) || `service-${Date.now()}`;
  const slugExists = state.services.some((s) => s.slug === baseSlug);
  const uniqueSlug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const created: Service = {
    ...input,
    id: `srv-${Date.now()}`,
    slug: uniqueSlug,
    created_at: now,
    updated_at: now,
  };
  state = { ...state, services: [created, ...state.services] };
  emit();
  return created;
}

export function updateService(
  id: string,
  patch: Partial<Omit<Service, "id" | "created_at">>
): Service | null {
  const existing = state.services.find((s) => s.id === id);
  if (!existing) return null;
  const updated: Service = {
    ...existing,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  state = {
    ...state,
    services: state.services.map((s) => (s.id === id ? updated : s)),
  };
  emit();
  return updated;
}

export function duplicateService(id: string): Service | null {
  const existing = state.services.find((s) => s.id === id);
  if (!existing) return null;
  const copyName = `${existing.name_en} (Copy)`;
  return createService({
    ...existing,
    name_en: copyName,
    name_ml: existing.name_ml ? `${existing.name_ml} (പകർപ്പ്)` : "",
    slug: slugify(copyName),
    is_active: false,
  });
}

export function deleteService(id: string): void {
  state = {
    ...state,
    services: state.services.filter((s) => s.id !== id),
  };
  emit();
}

/* --------------------------------------------------------------------------
   APPLICATIONS
   -------------------------------------------------------------------------- */

export function getApplications(): Application[] {
  return [...state.applications].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function getApplicationById(id: string): Application | undefined {
  return state.applications.find((a) => a.id === id);
}

export function createApplication(input: {
  service_id: string;
  applicant: { name: string; phone: string; email: string };
  field_values: Record<string, string>;
  documents: ApplicationDocument[];
}): Application {
  const now = new Date().toISOString();
  const nextNum = 101 + state.applications.length;
  const ref = `AKS-2026-${String(nextNum).padStart(5, "0")}`;

  const created: Application = {
    id: `app-${Date.now()}`,
    reference_no: ref,
    service_id: input.service_id,
    applicant: input.applicant,
    field_values: input.field_values,
    documents: input.documents,
    status: "Submitted",
    status_history: [
      {
        status: "Submitted",
        note: "Application submitted via online form.",
        changed_at: now,
        changed_by: "Applicant",
      },
    ],
    admin_note_to_applicant: "",
    internal_note: "",
    created_at: now,
    updated_at: now,
  };

  state = { ...state, applications: [created, ...state.applications] };
  emit();
  return created;
}

export function updateApplicationStatus(
  id: string,
  input: {
    status: ApplicationStatus;
    admin_note_to_applicant: string;
    internal_note: string;
  }
): Application | null {
  const existing = state.applications.find((a) => a.id === id);
  if (!existing) return null;
  const now = new Date().toISOString();
  const historyNote =
    input.admin_note_to_applicant.trim() ||
    `Status updated to ${input.status}.`;

  const updated: Application = {
    ...existing,
    status: input.status,
    admin_note_to_applicant: input.admin_note_to_applicant,
    internal_note: input.internal_note,
    updated_at: now,
    status_history: [
      ...existing.status_history,
      {
        status: input.status,
        note: historyNote,
        changed_at: now,
        changed_by: "Admin",
      },
    ],
  };

  state = {
    ...state,
    applications: state.applications.map((a) => (a.id === id ? updated : a)),
  };
  emit();
  return updated;
}
