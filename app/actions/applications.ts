"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { getCenterSettings } from "@/lib/data-service";
import { normalizeIndianPhone } from "@/lib/auth/phone";
import type { DbApplicationStatus, ExtraField } from "@/types/models";

// TODO: Add scheduled cleanup for abandoned 'draft' applications older than 24 hours.

export async function createDraftApplicationAction(input: {
  serviceId: string;
  applicantName: string;
  applicantPhone: string;
  fieldValues: Record<string, string>;
}): Promise<{
  ok: boolean;
  applicationId?: string;
  referenceNo?: string;
  userId?: string;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return { ok: false, error: "Please log in to submit an application." };
    }

    const name = input.applicantName.trim();
    if (!name) {
      return { ok: false, error: "Please enter your full name." };
    }

    const phoneRes = normalizeIndianPhone(input.applicantPhone);
    if (!phoneRes.ok) {
      return { ok: false, error: phoneRes.error };
    }

    const { data: service, error: srvErr } = await supabase
      .from("services")
      .select("id, name_en, government_fee, service_charge, extra_fields, is_active")
      .eq("id", input.serviceId)
      .eq("is_active", true)
      .maybeSingle();

    if (srvErr || !service) {
      return { ok: false, error: "This service is no longer available." };
    }

    const extraFields = Array.isArray(service.extra_fields)
      ? (service.extra_fields as ExtraField[])
      : [];

    for (const field of extraFields) {
      const val = (input.fieldValues[field.id] ?? "").trim();
      if (field.is_required && !val) {
        return { ok: false, error: `${field.label_en} is required.` };
      }
    }

    const totalFee =
      Number(service.government_fee ?? 0) + Number(service.service_charge ?? 0);

    const { data: created, error: insErr } = await supabase
      .from("applications")
      .insert({
        user_id: user.id,
        service_id: service.id,
        service_name_snapshot: service.name_en,
        fee_snapshot: totalFee,
        applicant_name: name,
        applicant_phone: phoneRes.phone,
        field_values: input.fieldValues,
        status: "draft",
      })
      .select("id, reference_no")
      .single();

    if (insErr || !created) {
      console.error("[createDraftApplicationAction]", insErr?.message);
      return { ok: false, error: "Could not start your application. Please try again." };
    }

    return {
      ok: true,
      applicationId: created.id,
      referenceNo: created.reference_no,
      userId: user.id,
    };
  } catch (err) {
    console.error("[createDraftApplicationAction]", err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

export async function submitApplicationAction(input: {
  applicationId: string;
  documents: Array<{
    serviceDocumentId: string | null;
    documentNameSnapshot: string;
    storagePath: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  }>;
}): Promise<{ ok: boolean; referenceNo?: string; error?: string }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return { ok: false, error: "Please log in to submit your application." };
    }

    const { data: app, error: appErr } = await supabase
      .from("applications")
      .select("id, reference_no, user_id, service_id, status, fee_total_snapshot")
      .eq("id", input.applicationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (appErr || !app) {
      return { ok: false, error: "Application not found." };
    }

    if (app.status !== "draft") {
      return { ok: false, error: "This application has already been submitted." };
    }

    // Verify all mandatory documents for this service were uploaded
    const { data: requiredDocs } = await supabase
      .from("service_documents")
      .select("id, name_en, is_mandatory")
      .eq("service_id", app.service_id);

    const uploadedIds = new Set(
      input.documents.map((d) => d.serviceDocumentId).filter(Boolean)
    );
    for (const reqDoc of requiredDocs ?? []) {
      if (reqDoc.is_mandatory && !uploadedIds.has(reqDoc.id)) {
        return {
          ok: false,
          error: `Missing mandatory document: ${reqDoc.name_en}`,
        };
      }
    }

    const settings = await getCenterSettings();
    const requiresPaymentScreenshot =
      Boolean(settings.upiId.trim()) && Number(app.fee_total_snapshot ?? 0) > 0;
    if (requiresPaymentScreenshot) {
      const hasPaymentScreenshot = input.documents.some(
        (d) =>
          d.serviceDocumentId === null ||
          d.documentNameSnapshot === "Payment Screenshot"
      );
      if (!hasPaymentScreenshot) {
        return {
          ok: false,
          error: "Missing mandatory document: Payment Screenshot",
        };
      }
    }

    // Verify each uploaded file exists in private storage under {user.id}/{app.id}/
    const folderPrefix = `${user.id}/${app.id}`;
    const { data: storedFiles, error: listErr } = await supabase.storage
      .from("application-documents")
      .list(folderPrefix);

    if (listErr) {
      console.error("[submitApplicationAction storage list]", listErr.message);
      return { ok: false, error: "Could not verify uploaded files." };
    }

    const storedNames = new Set((storedFiles ?? []).map((f) => f.name));
    for (const doc of input.documents) {
      if (!doc.storagePath.startsWith(`${folderPrefix}/`)) {
        return { ok: false, error: "Invalid document storage path." };
      }
      const filePart = doc.storagePath.slice(folderPrefix.length + 1);
      if (!storedNames.has(filePart)) {
        return {
          ok: false,
          error: `Uploaded file missing in storage: ${doc.fileName}`,
        };
      }
    }

    if (input.documents.length > 0) {
      const { error: docInsErr } = await supabase
        .from("application_documents")
        .insert(
          input.documents.map((d) => ({
            application_id: app.id,
            service_document_id: d.serviceDocumentId || null,
            document_name_snapshot: d.documentNameSnapshot,
            storage_path: d.storagePath,
            file_name: d.fileName,
            mime_type: d.mimeType,
            size_bytes: d.sizeBytes,
          }))
        );

      if (docInsErr) {
        console.error("[submitApplicationAction doc insert]", docInsErr.message);
        return { ok: false, error: "Could not save document records." };
      }
    }

    const { error: submitErr } = await supabase
      .from("applications")
      .update({ status: "submitted" })
      .eq("id", app.id)
      .eq("user_id", user.id);

    if (submitErr) {
      console.error("[submitApplicationAction submit]", submitErr.message);
      return { ok: false, error: "Could not finalize submission." };
    }

    revalidatePath("/account");
    revalidatePath("/admin");
    revalidatePath("/admin/applications");
    return { ok: true, referenceNo: app.reference_no };
  } catch (err) {
    console.error("[submitApplicationAction]", err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

export async function updateApplicationStatusAction(input: {
  id: string;
  status: DbApplicationStatus;
  note_to_applicant: string;
  internal_note: string;
  attachments?: Array<{
    storagePath: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  }>;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const profile = await getCurrentUserWithProfile();
    if (!profile || profile.role !== "admin") {
      return { ok: false, error: "Unauthorized" };
    }

    const supabase = await createClient();
    const { data: existing } = await supabase
      .from("applications")
      .select("user_id, status")
      .eq("id", input.id)
      .maybeSingle();

    if (!existing) {
      return { ok: false, error: "Application not found." };
    }

    const { error } = await supabase
      .from("applications")
      .update({
        status: input.status,
        note_to_applicant: input.note_to_applicant.trim(),
        internal_note: input.internal_note.trim(),
      })
      .eq("id", input.id);

    if (error) {
      console.error("[updateApplicationStatusAction]", error.message);
      return { ok: false, error: "Could not update application." };
    }

    const attachments = input.attachments ?? [];

    // Verify centre (govt response) files before recording them
    if (attachments.length > 0) {
      const expectedPrefix = `${existing.user_id}/${input.id}/responses/`;
      const responsesFolder = `${existing.user_id}/${input.id}/responses`;
      const { data: storedFiles, error: listErr } = await supabase.storage
        .from("application-documents")
        .list(responsesFolder, { limit: 100 });

      if (listErr) {
        return { ok: false, error: "Could not verify uploaded files." };
      }

      const storedNames = new Set((storedFiles ?? []).map((f) => f.name));
      for (const file of attachments) {
        if (!file.storagePath.startsWith(expectedPrefix)) {
          return { ok: false, error: "Invalid file storage path." };
        }
        const filePart = file.storagePath.slice(expectedPrefix.length);
        if (!storedNames.has(filePart)) {
          return {
            ok: false,
            error: `Uploaded file missing in storage: ${file.fileName}`,
          };
        }
        if (!file.sizeBytes || file.sizeBytes > 10485760) {
          return { ok: false, error: `File too large: ${file.fileName}` };
        }
      }
    }

    // The status-change trigger writes a history entry when the status changed.
    // Resolve that entry (or create one for note/attachment-only updates) so
    // attached files can be linked to the exact timeline entry.
    let historyEntryId: string | null = null;
    const statusChanged = existing?.status !== input.status;
    const hasNote = Boolean(input.note_to_applicant.trim());

    if (statusChanged) {
      const { data: latestEntry } = await supabase
        .from("application_status_history")
        .select("id")
        .eq("application_id", input.id)
        .order("changed_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      historyEntryId = latestEntry?.id ?? null;
    }

    // If status didn't change (so DB trigger didn't fire) but admin updated note, record in history
    if (existing && existing.status === input.status && (input.note_to_applicant.trim() || attachments.length > 0)) {
      const note = hasNote
        ? input.note_to_applicant.trim()
        : `${attachments.length} file${attachments.length === 1 ? "" : "s"} received from the department.`;
      const { data: createdEntry, error: histErr } = await supabase
        .from("application_status_history")
        .insert({
          application_id: input.id,
          status: input.status,
          note,
          changed_by: profile.id,
        })
        .select("id")
        .single();

      if (histErr) {
        console.error("[updateApplicationStatusAction history]", histErr.message);
        return { ok: false, error: "Could not save the status update timeline." };
      }
      historyEntryId = createdEntry?.id ?? null;
    }

    if (attachments.length > 0) {
      if (!historyEntryId) {
        return { ok: false, error: "Could not attach files. Please try again." };
      }

      const { error: docInsErr } = await supabase
        .from("application_documents")
        .insert(
          attachments.map((file) => ({
            application_id: input.id,
            service_document_id: null,
            document_name_snapshot: file.fileName,
            storage_path: file.storagePath,
            file_name: file.fileName,
            mime_type: file.mimeType || "application/octet-stream",
            size_bytes: file.sizeBytes,
            source: "admin",
            status_history_id: historyEntryId,
          }))
        );

      if (docInsErr) {
        console.error("[updateApplicationStatusAction files]", docInsErr.message);
        return { ok: false, error: "Could not save attached files." };
      }
    }

    revalidatePath("/admin");
    revalidatePath("/admin/applications");
    revalidatePath(`/admin/applications/${input.id}`);
    revalidatePath("/account");
    revalidatePath(`/account/applications/${input.id}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Unauthorized or failed." };
  }
}

export async function getSignedDocumentUrlAction(
  storagePath: string
): Promise<{ ok: boolean; url?: string; error?: string }> {
  try {
    const profile = await getCurrentUserWithProfile();
    if (!profile || profile.role !== "admin") {
      return { ok: false, error: "Unauthorized" };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.storage
      .from("application-documents")
      .createSignedUrl(storagePath, 300);

    if (error || !data?.signedUrl) {
      console.error("[getSignedDocumentUrlAction]", error?.message);
      return { ok: false, error: "Could not generate preview URL." };
    }

    return { ok: true, url: data.signedUrl };
  } catch {
    return { ok: false, error: "Could not generate preview URL." };
  }
}

export async function resubmitApplicationAction(input: {
  applicationId: string;
  applicantName: string;
  applicantPhone: string;
  fieldValues: Record<string, string>;
  replacedDocumentIds: string[];
  newDocuments: Array<{
    serviceDocumentId: string | null;
    documentNameSnapshot: string;
    storagePath: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  }>;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return { ok: false, error: "Please log in to resubmit." };
    }

    const name = input.applicantName.trim();
    if (!name) return { ok: false, error: "Please enter your full name." };

    const phoneRes = normalizeIndianPhone(input.applicantPhone);
    if (!phoneRes.ok) return { ok: false, error: phoneRes.error };

    const { data: app, error: appErr } = await supabase
      .from("applications")
      .select("id, user_id, service_id, status")
      .eq("id", input.applicationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (appErr || !app) {
      return { ok: false, error: "Application not found." };
    }

    if (app.status === "completed" || app.status === "rejected" || app.status === "draft") {
      return {
        ok: false,
        error: "This application can no longer be edited.",
      };
    }

    const { data: service } = await supabase
      .from("services")
      .select("extra_fields")
      .eq("id", app.service_id)
      .maybeSingle();

    const extraFields = Array.isArray(service?.extra_fields)
      ? (service.extra_fields as ExtraField[])
      : [];

    for (const field of extraFields) {
      const val = (input.fieldValues[field.id] ?? "").trim();
      if (field.is_required && !val) {
        return { ok: false, error: `${field.label_en} is required.` };
      }
    }

    if (input.newDocuments.length > 0) {
      const folderPrefix = `${user.id}/${app.id}`;
      const { data: storedFiles, error: listErr } = await supabase.storage
        .from("application-documents")
        .list(folderPrefix);

      if (listErr) {
        return { ok: false, error: "Could not verify uploaded files." };
      }

      const storedNames = new Set((storedFiles ?? []).map((f) => f.name));
      for (const doc of input.newDocuments) {
        if (!doc.storagePath.startsWith(`${folderPrefix}/`)) {
          return { ok: false, error: "Invalid document storage path." };
        }
        const filePart = doc.storagePath.slice(folderPrefix.length + 1);
        if (!storedNames.has(filePart)) {
          return {
            ok: false,
            error: `Uploaded file missing in storage: ${doc.fileName}`,
          };
        }
      }
    }

    if (input.replacedDocumentIds.length > 0) {
      await supabase
        .from("application_documents")
        .delete()
        .in("id", input.replacedDocumentIds)
        .eq("application_id", app.id)
        .eq("source", "customer");
    }

    if (input.newDocuments.length > 0) {
      const { error: docInsErr } = await supabase
        .from("application_documents")
        .insert(
          input.newDocuments.map((d) => ({
            application_id: app.id,
            service_document_id: d.serviceDocumentId || null,
            document_name_snapshot: d.documentNameSnapshot,
            storage_path: d.storagePath,
            file_name: d.fileName,
            mime_type: d.mimeType,
            size_bytes: d.sizeBytes,
          }))
        );

      if (docInsErr) {
        console.error("[resubmitApplicationAction doc insert]", docInsErr.message);
        return { ok: false, error: "Could not save updated documents." };
      }
    }

    const { error: updErr } = await supabase
      .from("applications")
      .update({
        applicant_name: name,
        applicant_phone: phoneRes.phone,
        field_values: input.fieldValues,
        status: "submitted",
      })
      .eq("id", app.id)
      .eq("user_id", user.id);

    if (updErr) {
      console.error("[resubmitApplicationAction update]", updErr.message);
      return { ok: false, error: "Could not resubmit application." };
    }

    revalidatePath("/account");
    revalidatePath(`/account/applications/${app.id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/applications");
    revalidatePath(`/admin/applications/${app.id}`);
    return { ok: true };
  } catch (err) {
    console.error("[resubmitApplicationAction]", err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

export async function getCustomerSignedDocumentUrlAction(
  applicationId: string,
  storagePath: string
): Promise<{ ok: boolean; url?: string; error?: string }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return { ok: false, error: "Unauthorized" };
    }

    if (!storagePath.startsWith(`${user.id}/${applicationId}/`)) {
      return { ok: false, error: "Unauthorized" };
    }

    const { data, error } = await supabase.storage
      .from("application-documents")
      .createSignedUrl(storagePath, 300);

    if (error || !data?.signedUrl) {
      return { ok: false, error: "Could not load document preview." };
    }

    return { ok: true, url: data.signedUrl };
  } catch {
    return { ok: false, error: "Could not load document preview." };
  }
}
