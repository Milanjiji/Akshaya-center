"use server";

import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { slugify } from "@/lib/slug";
import type { ExtraField, RequiredDocument } from "@/types/models";

async function requireAdmin() {
  const profile = await getCurrentUserWithProfile();
  if (!profile || profile.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return profile;
}

function invalidateServicesCache(slug?: string) {
  updateTag("services");
  revalidateTag("services", "max");
  revalidatePath("/");
  revalidatePath("/services");
  if (slug) revalidatePath(`/services/${slug}`);
  revalidatePath("/admin/services");
  revalidatePath("/admin/categories");
}

/* --------------------------------------------------------------------------
   CATEGORIES
   -------------------------------------------------------------------------- */

export async function createCategoryAction(input: {
  name_en: string;
  name_ml: string;
  icon: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const nameEn = input.name_en.trim();
    if (!nameEn) return { ok: false, error: "Category name (EN) is required." };

    const { data: existing } = await supabase
      .from("categories")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1);

    const maxOrder = Number(existing?.[0]?.sort_order ?? 0);
    const baseSlug = slugify(nameEn) || `cat-${Date.now()}`;

    const { error } = await supabase.from("categories").insert({
      slug: baseSlug,
      name_en: nameEn,
      name_ml: input.name_ml.trim(),
      icon: input.icon || "FileText",
      sort_order: maxOrder + 1,
      is_active: true,
    });

    if (error) {
      console.error("[createCategoryAction]", error.message);
      return { ok: false, error: "Could not create category." };
    }

    invalidateServicesCache();
    return { ok: true };
  } catch {
    return { ok: false, error: "Unauthorized or failed." };
  }
}

export async function updateCategoryAction(
  id: string,
  patch: { name_en?: string; name_ml?: string; icon?: string; is_active?: boolean }
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("categories")
      .update(patch)
      .eq("id", id);

    if (error) {
      console.error("[updateCategoryAction]", error.message);
      return { ok: false, error: "Could not update category." };
    }

    invalidateServicesCache();
    return { ok: true };
  } catch {
    return { ok: false, error: "Unauthorized or failed." };
  }
}

export async function reorderCategoryAction(
  id: string,
  direction: "up" | "down"
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data: cats } = await supabase
      .from("categories")
      .select("id, sort_order")
      .order("sort_order", { ascending: true });

    if (!cats) return { ok: false };
    const idx = cats.findIndex((c) => c.id === id);
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || targetIdx < 0 || targetIdx >= cats.length) {
      return { ok: false };
    }

    const current = cats[idx];
    const target = cats[targetIdx];

    await Promise.all([
      supabase
        .from("categories")
        .update({ sort_order: target.sort_order })
        .eq("id", current.id),
      supabase
        .from("categories")
        .update({ sort_order: current.sort_order })
        .eq("id", target.id),
    ]);

    invalidateServicesCache();
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function deleteCategoryAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { count } = await supabase
      .from("services")
      .select("*", { count: "exact", head: true })
      .eq("category_id", id);

    if ((count ?? 0) > 0) {
      return {
        ok: false,
        error:
          "Cannot delete this category because services still use it. Reassign or hide those services first.",
      };
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      console.error("[deleteCategoryAction]", error.message);
      return { ok: false, error: "Could not delete category." };
    }

    invalidateServicesCache();
    return { ok: true };
  } catch {
    return { ok: false, error: "Unauthorized or failed." };
  }
}

/* --------------------------------------------------------------------------
   SERVICES
   -------------------------------------------------------------------------- */

export interface ServiceSaveInput {
  slug: string;
  name_en: string;
  name_ml: string;
  category_id: string;
  short_description_en: string;
  short_description_ml: string;
  full_description_en: string;
  full_description_ml: string;
  processing_time: string;
  government_fee: number;
  service_charge: number;
  fee_note: string;
  extra_fields: ExtraField[];
  required_documents: RequiredDocument[];
  is_active: boolean;
  is_popular: boolean;
}

export async function saveServiceAction(
  input: ServiceSaveInput,
  existingId?: string
): Promise<{ ok: boolean; id?: string; slug?: string; error?: string }> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const baseSlug = slugify(input.slug || input.name_en) || `service-${Date.now()}`;

    if (existingId) {
      const { error: updErr } = await supabase
        .from("services")
        .update({
          slug: baseSlug,
          name_en: input.name_en.trim(),
          name_ml: input.name_ml.trim(),
          category_id: input.category_id,
          short_description_en: input.short_description_en.trim(),
          short_description_ml: input.short_description_ml.trim(),
          full_description_en: input.full_description_en.trim(),
          full_description_ml: input.full_description_ml.trim(),
          processing_time: input.processing_time.trim() || "3–5 working days",
          government_fee: input.government_fee,
          service_charge: input.service_charge,
          fee_note: input.fee_note.trim(),
          extra_fields: input.extra_fields,
          is_active: input.is_active,
          is_popular: input.is_popular,
        })
        .eq("id", existingId);

      if (updErr) {
        console.error("[saveServiceAction update]", updErr.message);
        return {
          ok: false,
          error: updErr.message.includes("unique")
            ? "A service with this URL slug already exists."
            : "Could not update service.",
        };
      }

      // Sync service_documents (replace cleanly in sort_order)
      await supabase
        .from("service_documents")
        .delete()
        .eq("service_id", existingId);

      if (input.required_documents.length > 0) {
        await supabase.from("service_documents").insert(
          input.required_documents.map((doc, idx) => ({
            service_id: existingId,
            name_en: doc.name_en.trim(),
            name_ml: doc.name_ml.trim(),
            description: doc.description.trim(),
            is_mandatory: doc.is_mandatory,
            accepted_formats: doc.accepted_formats,
            max_size_mb: doc.max_size_mb,
            sort_order: idx + 1,
          }))
        );
      }

      invalidateServicesCache(baseSlug);
      return { ok: true, id: existingId, slug: baseSlug };
    }

    // Create new service
    const { data: existingSlug } = await supabase
      .from("services")
      .select("id")
      .eq("slug", baseSlug)
      .maybeSingle();

    const finalSlug = existingSlug
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const { data: created, error: insErr } = await supabase
      .from("services")
      .insert({
        slug: finalSlug,
        name_en: input.name_en.trim(),
        name_ml: input.name_ml.trim(),
        category_id: input.category_id,
        short_description_en: input.short_description_en.trim(),
        short_description_ml: input.short_description_ml.trim(),
        full_description_en: input.full_description_en.trim(),
        full_description_ml: input.full_description_ml.trim(),
        processing_time: input.processing_time.trim() || "3–5 working days",
        government_fee: input.government_fee,
        service_charge: input.service_charge,
        fee_note: input.fee_note.trim(),
        extra_fields: input.extra_fields,
        is_active: input.is_active,
        is_popular: input.is_popular,
      })
      .select("id, slug")
      .single();

    if (insErr || !created) {
      console.error("[saveServiceAction create]", insErr?.message);
      return { ok: false, error: "Could not create service." };
    }

    if (input.required_documents.length > 0) {
      await supabase.from("service_documents").insert(
        input.required_documents.map((doc, idx) => ({
          service_id: created.id,
          name_en: doc.name_en.trim(),
          name_ml: doc.name_ml.trim(),
          description: doc.description.trim(),
          is_mandatory: doc.is_mandatory,
          accepted_formats: doc.accepted_formats,
          max_size_mb: doc.max_size_mb,
          sort_order: idx + 1,
        }))
      );
    }

    invalidateServicesCache(created.slug);
    return { ok: true, id: created.id, slug: created.slug };
  } catch {
    return { ok: false, error: "Unauthorized or failed." };
  }
}

export async function toggleServiceFlagAction(
  id: string,
  field: "is_active" | "is_popular",
  value: boolean
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("services")
      .update({ [field]: value })
      .eq("id", id)
      .select("slug")
      .single();

    if (error) return { ok: false };
    invalidateServicesCache(data?.slug);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function duplicateServiceAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data: srv } = await supabase
      .from("services")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!srv) return { ok: false, error: "Service not found." };

    const { data: docs } = await supabase
      .from("service_documents")
      .select("*")
      .eq("service_id", id)
      .order("sort_order", { ascending: true });

    const copyName = `${srv.name_en} (Copy)`;
    const copySlug = `${slugify(copyName)}-${Date.now().toString().slice(-4)}`;

    const { data: created, error } = await supabase
      .from("services")
      .insert({
        category_id: srv.category_id,
        slug: copySlug,
        name_en: copyName,
        name_ml: srv.name_ml ? `${srv.name_ml} (പകർപ്പ്)` : "",
        short_description_en: srv.short_description_en,
        short_description_ml: srv.short_description_ml,
        full_description_en: srv.full_description_en,
        full_description_ml: srv.full_description_ml,
        processing_time: srv.processing_time,
        government_fee: srv.government_fee,
        service_charge: srv.service_charge,
        fee_note: srv.fee_note,
        extra_fields: srv.extra_fields,
        is_active: false,
        is_popular: false,
      })
      .select("id")
      .single();

    if (error || !created) return { ok: false, error: "Could not duplicate." };

    if (docs && docs.length > 0) {
      await supabase.from("service_documents").insert(
        docs.map((d) => ({
          service_id: created.id,
          name_en: d.name_en,
          name_ml: d.name_ml,
          description: d.description,
          is_mandatory: d.is_mandatory,
          accepted_formats: d.accepted_formats,
          max_size_mb: d.max_size_mb,
          sort_order: d.sort_order,
        }))
      );
    }

    invalidateServicesCache();
    return { ok: true };
  } catch {
    return { ok: false, error: "Unauthorized or failed." };
  }
}

export async function deleteServiceAction(
  id: string
): Promise<{ ok: boolean; hasApplications?: boolean; error?: string }> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { count } = await supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .eq("service_id", id);

    if ((count ?? 0) > 0) {
      return {
        ok: false,
        hasApplications: true,
        error:
          "This service has existing applications and cannot be deleted. You can hide it instead.",
      };
    }

    const { data: srv } = await supabase
      .from("services")
      .select("slug")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) {
      console.error("[deleteServiceAction]", error.message);
      return { ok: false, error: "Could not delete service." };
    }

    invalidateServicesCache(srv?.slug);
    return { ok: true };
  } catch {
    return { ok: false, error: "Unauthorized or failed." };
  }
}
