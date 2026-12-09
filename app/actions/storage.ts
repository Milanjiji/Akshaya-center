"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";

export async function deleteAttachmentsAction(
  documentIds: string[]
): Promise<{ ok: boolean; deletedCount?: number; freedBytes?: number; error?: string }> {
  try {
    const profile = await getCurrentUserWithProfile();
    if (!profile || profile.role !== "admin") {
      return { ok: false, error: "Unauthorized" };
    }

    const ids = Array.from(new Set(documentIds.map((id) => id.trim()).filter(Boolean)));
    if (ids.length === 0) {
      return { ok: false, error: "No attachments selected." };
    }

    const admin = createAdminClient();
    const { data: docs, error: fetchErr } = await admin
      .from("application_documents")
      .select("id, storage_path, size_bytes")
      .in("id", ids);

    if (fetchErr) {
      return { ok: false, error: fetchErr.message };
    }

    const rows = docs ?? [];
    if (rows.length === 0) {
      return { ok: false, error: "Selected attachments were not found." };
    }

    const storagePaths = rows
      .map((r) => String(r.storage_path ?? "").trim())
      .filter(Boolean);

    if (storagePaths.length > 0) {
      const { error: storageErr } = await admin.storage
        .from("application-documents")
        .remove(storagePaths);
      if (storageErr) {
        return { ok: false, error: storageErr.message };
      }
    }

    const { error: delErr } = await admin
      .from("application_documents")
      .delete()
      .in(
        "id",
        rows.map((r) => String(r.id))
      );

    if (delErr) {
      return { ok: false, error: delErr.message };
    }

    const freedBytes = rows.reduce(
      (sum, r) => sum + Number(r.size_bytes ?? 0),
      0
    );

    revalidatePath("/admin/limits");
    revalidatePath("/admin/applications");
    revalidatePath("/admin");

    return {
      ok: true,
      deletedCount: rows.length,
      freedBytes,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete attachments.",
    };
  }
}
