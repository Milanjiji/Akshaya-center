import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { CENTRE_CONFIG } from "@/config/centre";
import { buildMapEmbedUrl } from "@/lib/maps";
import { createPublicAnonClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import type {
  AdminApplication,
  AdminAttachmentItem,
  AdminStorageUsage,
  AdminUserDetail,
  AdminUserDocument,
  AdminUserSummary,
  ApplicationDocument,
  Category,
  CenterSettings,
  CustomerApplication,
  CustomerApplicationListItem,
  DbApplicationStatus,
  DocumentFormat,
  ExtraField,
  RequiredDocument,
  Service,
  StatusHistoryEntry,
} from "@/types/models";

/* --------------------------------------------------------------------------
   ROW MAPPERS
   -------------------------------------------------------------------------- */

function mapServiceRow(
  row: Record<string, unknown>,
  docs: RequiredDocument[]
): Service {
  const govFee = Number(row.government_fee ?? 0);
  const srvCharge = Number(row.service_charge ?? 0);
  return {
    id: String(row.id),
    slug: String(row.slug),
    name_en: String(row.name_en ?? ""),
    name_ml: String(row.name_ml ?? ""),
    category_id: String(row.category_id),
    short_description_en: String(row.short_description_en ?? ""),
    short_description_ml: String(row.short_description_ml ?? ""),
    full_description_en: String(row.full_description_en ?? ""),
    full_description_ml: String(row.full_description_ml ?? ""),
    processing_time: String(row.processing_time ?? "3–5 working days"),
    fee: {
      government_fee: govFee,
      service_charge: srvCharge,
      total: govFee + srvCharge,
      note: String(row.fee_note ?? ""),
    },
    required_documents: docs,
    extra_fields: Array.isArray(row.extra_fields)
      ? (row.extra_fields as ExtraField[])
      : [],
    is_active: Boolean(row.is_active),
    is_popular: Boolean(row.is_popular),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapDocRow(row: Record<string, unknown>): RequiredDocument {
  return {
    id: String(row.id),
    service_id: row.service_id ? String(row.service_id) : undefined,
    name_en: String(row.name_en ?? ""),
    name_ml: String(row.name_ml ?? ""),
    description: String(row.description ?? ""),
    is_mandatory: Boolean(row.is_mandatory),
    accepted_formats: Array.isArray(row.accepted_formats)
      ? (row.accepted_formats as DocumentFormat[])
      : ["pdf", "jpg", "png"],
    max_size_mb: Number(row.max_size_mb ?? 5),
    sort_order: Number(row.sort_order ?? 0),
  };
}

/* --------------------------------------------------------------------------
   PUBLIC CACHED READS (tag: 'services')
   -------------------------------------------------------------------------- */

function getDefaultCenterSettings(): CenterSettings {
  return {
    centreName: CENTRE_CONFIG.centreName,
    centreSubtitle: CENTRE_CONFIG.centreSubtitle,
    location: CENTRE_CONFIG.location,
    address: CENTRE_CONFIG.address,
    landmark: CENTRE_CONFIG.landmark,
    phone: CENTRE_CONFIG.phone,
    phoneHref: CENTRE_CONFIG.phoneHref,
    whatsapp: CENTRE_CONFIG.whatsapp,
    whatsappHref: CENTRE_CONFIG.whatsappHref,
    email: CENTRE_CONFIG.email,
    emailHref: CENTRE_CONFIG.emailHref,
    mapUrl: CENTRE_CONFIG.mapUrl,
    mapEmbedUrl: CENTRE_CONFIG.mapEmbedUrl,
    hoursDisplay: CENTRE_CONFIG.hoursDisplay,
    stats: {
      years: CENTRE_CONFIG.stats.years,
      customers: CENTRE_CONFIG.stats.customers,
      services: CENTRE_CONFIG.stats.services,
      rating: CENTRE_CONFIG.stats.rating,
    },
    googleReviewsUrl: CENTRE_CONFIG.googleReviewsUrl,
    upiId: "",
    upiPayeeName: CENTRE_CONFIG.centreName,
  };
}

export async function getCenterSettings(): Promise<CenterSettings> {
  "use cache";
  cacheTag("settings");
  cacheLife("minutes");

  const fallback = getDefaultCenterSettings();
  try {
    const supabase = createPublicAnonClient();
    const { data, error } = await supabase
      .from("center_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return fallback;

    const phone = String(data.phone || "").trim() || fallback.phone;
    const whatsappRaw = String(data.whatsapp || "").trim();
    const whatsappDigits = whatsappRaw.replace(/\D/g, "");
    const whatsapp = whatsappRaw || fallback.whatsapp;
    const email = String(data.email || "").trim() || fallback.email;
    const address = String(data.address || "").trim() || fallback.address;
    const location = String(data.location || "").trim() || fallback.location;
    const mapUrl = String(data.map_url || "").trim() || fallback.mapUrl;

    return {
      centreName: String(data.centre_name || "").trim() || fallback.centreName,
      centreSubtitle:
        String(data.centre_subtitle || "").trim() || fallback.centreSubtitle,
      location,
      address,
      landmark: String(data.landmark || "").trim() || fallback.landmark,
      phone,
      phoneHref: phone && !phone.startsWith("{{") ? `tel:${phone.replace(/\s+/g, "")}` : fallback.phoneHref,
      whatsapp,
      whatsappHref: whatsappDigits
        ? `https://wa.me/${whatsappDigits.startsWith("91") ? whatsappDigits : `91${whatsappDigits}`}`
        : fallback.whatsappHref,
      email,
      emailHref: email && !email.startsWith("{{") ? `mailto:${email}` : fallback.emailHref,
      mapUrl,
      mapEmbedUrl: buildMapEmbedUrl(
        String(data.map_embed_url || ""),
        mapUrl,
        address,
        location,
        fallback.mapEmbedUrl
      ),
      hoursDisplay:
        String(data.hours_display || "").trim() || fallback.hoursDisplay,
      stats: {
        years: String(data.years_serving || "").trim() || fallback.stats.years,
        customers:
          String(data.customers_helped || "").trim() || fallback.stats.customers,
        services:
          String(data.services_count || "").trim() || fallback.stats.services,
        rating: String(data.google_rating || "").trim() || fallback.stats.rating,
      },
      googleReviewsUrl:
        String(data.google_reviews_url || "").trim() ||
        fallback.googleReviewsUrl,
      upiId: String(data.upi_id || "").trim(),
      upiPayeeName:
        String(data.upi_payee_name || "").trim() ||
        String(data.centre_name || "").trim() ||
        fallback.centreName,
    };
  } catch {
    return fallback;
  }
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("services");
  cacheLife("minutes");

  try {
    const supabase = createPublicAnonClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, slug, name_en, name_ml, icon, sort_order, is_active")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data) {
      if (error) console.error("[getCategories]", error.message);
      return [];
    }
    return data as Category[];
  } catch {
    return [];
  }
}

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheTag("services");
  cacheLife("minutes");

  try {
    const supabase = createPublicAnonClient();
    const [{ data: srvRows, error: srvErr }, { data: docRows, error: docErr }] =
      await Promise.all([
        supabase
          .from("services")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("service_documents")
          .select("*")
          .order("sort_order", { ascending: true }),
      ]);

    if (srvErr || !srvRows) {
      if (srvErr) console.error("[getServices]", srvErr.message);
      return [];
    }
    if (docErr) {
      console.error("[getServices docs]", docErr.message);
    }

    const docsByService = new Map<string, RequiredDocument[]>();
    (docRows ?? []).forEach((d) => {
      const mapped = mapDocRow(d as Record<string, unknown>);
      if (!mapped.service_id) return;
      const list = docsByService.get(mapped.service_id) ?? [];
      list.push(mapped);
      docsByService.set(mapped.service_id, list);
    });

    return srvRows.map((row) =>
      mapServiceRow(
        row as Record<string, unknown>,
        docsByService.get(String(row.id)) ?? []
      )
    );
  } catch {
    return [];
  }
}

export async function getPopularServices(): Promise<Service[]> {
  const all = await getServices();
  const popular = all.filter((s) => s.is_popular);
  return popular.length > 0 ? popular : all.slice(0, 6);
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  "use cache";
  cacheTag("services");
  cacheLife("minutes");

  try {
    const supabase = createPublicAnonClient();
    const { data: srv, error } = await supabase
      .from("services")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !srv) return null;

    const { data: docs } = await supabase
      .from("service_documents")
      .select("*")
      .eq("service_id", srv.id)
      .order("sort_order", { ascending: true });

    return mapServiceRow(
      srv as Record<string, unknown>,
      (docs ?? []).map((d) => mapDocRow(d as Record<string, unknown>))
    );
  } catch {
    return null;
  }
}

/* --------------------------------------------------------------------------
   ADMIN READS (never cached, authenticated server client + RLS)
   -------------------------------------------------------------------------- */

export async function getAdminCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error || !data) return [];
  return data as Category[];
}

export async function getAdminServices(): Promise<Service[]> {
  const supabase = await createClient();
  const [{ data: srvRows }, { data: docRows }] = await Promise.all([
    supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("service_documents")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  if (!srvRows) return [];

  const docsByService = new Map<string, RequiredDocument[]>();
  (docRows ?? []).forEach((d) => {
    const mapped = mapDocRow(d as Record<string, unknown>);
    if (!mapped.service_id) return;
    const list = docsByService.get(mapped.service_id) ?? [];
    list.push(mapped);
    docsByService.set(mapped.service_id, list);
  });

  return srvRows.map((row) =>
    mapServiceRow(
      row as Record<string, unknown>,
      docsByService.get(String(row.id)) ?? []
    )
  );
}

export async function getServiceById(id: string): Promise<Service | null> {
  const supabase = await createClient();
  const { data: srv, error } = await supabase
    .from("services")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !srv) return null;

  const { data: docs } = await supabase
    .from("service_documents")
    .select("*")
    .eq("service_id", srv.id)
    .order("sort_order", { ascending: true });

  return mapServiceRow(
    srv as Record<string, unknown>,
    (docs ?? []).map((d) => mapDocRow(d as Record<string, unknown>))
  );
}

/* --------------------------------------------------------------------------
   CUSTOMER APPLICATION READS (my_applications view excludes internal_note)
   -------------------------------------------------------------------------- */

export async function getMyApplications(): Promise<CustomerApplicationListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("my_applications")
    .select("*")
    .neq("status", "draft")
    .order("submitted_at", { ascending: false });

  if (error || !data) return [];

  const applications = data as CustomerApplication[];
  if (applications.length === 0) return [];

  const { data: centreDocuments } = await supabase
    .from("application_documents")
    .select(
      "id, application_id, service_document_id, document_name_snapshot, storage_path, file_name, mime_type, size_bytes, uploaded_at, source, status_history_id"
    )
    .in(
      "application_id",
      applications.map((app) => app.id)
    )
    .eq("source", "admin")
    .order("uploaded_at", { ascending: true });

  const documentsByApplicationId = new Map<string, ApplicationDocument[]>();
  (centreDocuments ?? []).forEach((doc) => {
    const applicationId = String(doc.application_id);
    const list = documentsByApplicationId.get(applicationId) ?? [];
    list.push(doc as ApplicationDocument);
    documentsByApplicationId.set(applicationId, list);
  });

  return applications.map((app) => ({
    ...app,
    centre_documents: documentsByApplicationId.get(app.id) ?? [],
  }));
}

export async function getMyApplicationDetail(id: string): Promise<{
  application: CustomerApplication;
  documents: ApplicationDocument[];
  history: StatusHistoryEntry[];
  extraFields: ExtraField[];
  requiredDocuments: RequiredDocument[];
} | null> {
  const supabase = await createClient();
  const { data: app, error } = await supabase
    .from("my_applications")
    .select("*")
    .eq("id", id)
    .neq("status", "draft")
    .maybeSingle();

  if (error || !app) return null;

  const [{ data: docs }, { data: history }, { data: srv }, { data: reqDocs }] =
    await Promise.all([
      supabase
        .from("application_documents")
        .select(
          "id, application_id, service_document_id, document_name_snapshot, storage_path, file_name, mime_type, size_bytes, uploaded_at, source, status_history_id"
        )
        .eq("application_id", id)
        .order("uploaded_at", { ascending: true }),
      supabase
        .from("application_status_history")
        .select("id, application_id, status, note, changed_by, changed_at")
        .eq("application_id", id)
        .order("changed_at", { ascending: true }),
      supabase
        .from("services")
        .select("extra_fields")
        .eq("id", app.service_id)
        .maybeSingle(),
      supabase
        .from("service_documents")
        .select("*")
        .eq("service_id", app.service_id)
        .order("sort_order", { ascending: true }),
    ]);

  return {
    application: app as CustomerApplication,
    documents: (docs ?? []) as ApplicationDocument[],
    history: (history ?? []) as StatusHistoryEntry[],
    extraFields: Array.isArray(srv?.extra_fields)
      ? (srv.extra_fields as ExtraField[])
      : [],
    requiredDocuments: (reqDocs ?? []).map((d) =>
      mapDocRow(d as Record<string, unknown>)
    ),
  };
}

/* --------------------------------------------------------------------------
   ADMIN APPLICATION READS (DB-level filtering & pagination, excludes drafts)
   -------------------------------------------------------------------------- */

export async function getAdminDashboardStats(): Promise<{
  total: number;
  newToday: number;
  underReview: number;
  docsNeeded: number;
  completedMonth: number;
  recent: AdminApplication[];
}> {
  const supabase = await createClient();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);

  const [
    { count: total },
    { count: newToday },
    { count: underReview },
    { count: docsNeeded },
    { count: completedMonth },
    { data: recent },
  ] = await Promise.all([
    supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .neq("status", "draft"),
    supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .neq("status", "draft")
      .gte("submitted_at", todayStart.toISOString()),
    supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .eq("status", "under_review"),
    supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .eq("status", "documents_needed"),
    supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .eq("status", "completed")
      .gte("updated_at", monthStart.toISOString()),
    supabase
      .from("applications")
      .select("*")
      .neq("status", "draft")
      .order("submitted_at", { ascending: false })
      .limit(6),
  ]);

  return {
    total: total ?? 0,
    newToday: newToday ?? 0,
    underReview: underReview ?? 0,
    docsNeeded: docsNeeded ?? 0,
    completedMonth: completedMonth ?? 0,
    recent: (recent ?? []) as AdminApplication[],
  };
}

export async function getAdminApplications(params: {
  status?: string;
  serviceId?: string;
  query?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}): Promise<{
  rows: AdminApplication[];
  totalCount: number;
  statusCounts: Record<string, number>;
}> {
  const supabase = await createClient();
  const page = Math.max(1, params.page ?? 1);
  const pageSize = params.pageSize ?? 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let q = supabase
    .from("applications")
    .select("*", { count: "exact" })
    .neq("status", "draft")
    .order("submitted_at", { ascending: false });

  if (params.status && params.status !== "all") {
    q = q.eq("status", params.status);
  }
  if (params.serviceId && params.serviceId !== "all") {
    q = q.eq("service_id", params.serviceId);
  }
  if (params.dateFrom) {
    q = q.gte("submitted_at", `${params.dateFrom}T00:00:00Z`);
  }
  if (params.dateTo) {
    q = q.lte("submitted_at", `${params.dateTo}T23:59:59Z`);
  }
  if (params.query?.trim()) {
    const term = params.query.trim();
    q = q.or(
      `reference_no.ilike.%${term}%,applicant_name.ilike.%${term}%,applicant_phone.ilike.%${term}%`
    );
  }

  const [{ data, count }, { data: allStatuses }] = await Promise.all([
    q.range(from, to),
    supabase.from("applications").select("status").neq("status", "draft"),
  ]);

  const statusCounts: Record<string, number> = { all: 0 };
  (allStatuses ?? []).forEach((r) => {
    const st = String(r.status);
    statusCounts.all = (statusCounts.all ?? 0) + 1;
    statusCounts[st] = (statusCounts[st] ?? 0) + 1;
  });

  return {
    rows: (data ?? []) as AdminApplication[],
    totalCount: count ?? 0,
    statusCounts,
  };
}

export async function getApplicationById(id: string): Promise<{
  application: AdminApplication;
  documents: ApplicationDocument[];
  history: StatusHistoryEntry[];
} | null> {
  const supabase = await createClient();
  const { data: app, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !app) return null;

  const [{ data: docs }, { data: history }] = await Promise.all([
    supabase
      .from("application_documents")
      .select("*")
      .eq("application_id", id)
      .order("uploaded_at", { ascending: true }),
    supabase
      .from("application_status_history")
      .select("*")
      .eq("application_id", id)
      .order("changed_at", { ascending: true }),
  ]);

  return {
    application: app as AdminApplication,
    documents: (docs ?? []) as ApplicationDocument[],
    history: (history ?? []) as StatusHistoryEntry[],
  };
}

export type { DbApplicationStatus };

/* --------------------------------------------------------------------------
   ADMIN USER MANAGEMENT READS
   -------------------------------------------------------------------------- */

export async function getAdminUsers(params?: {
  role?: "all" | "customer" | "admin";
  query?: string;
}): Promise<{
  users: AdminUserSummary[];
  counts: { all: number; customer: number; admin: number };
}> {
  const me = await getCurrentUserWithProfile();
  if (!me || me.role !== "admin") {
    return { users: [], counts: { all: 0, customer: 0, admin: 0 } };
  }

  const admin = createAdminClient();
  const [{ data: profiles }, { data: apps }] = await Promise.all([
    admin
      .from("profiles")
      .select("id, username, phone, full_name, role, created_at, updated_at")
      .order("created_at", { ascending: false }),
    admin.from("applications").select("user_id").neq("status", "draft"),
  ]);

  const appCountMap = new Map<string, number>();
  (apps ?? []).forEach((a) => {
    const uid = String(a.user_id);
    appCountMap.set(uid, (appCountMap.get(uid) ?? 0) + 1);
  });

  const allUsers: AdminUserSummary[] = (profiles ?? []).map((p) => ({
    id: String(p.id),
    username: String(p.username ?? ""),
    phone: String(p.phone ?? ""),
    full_name: String(p.full_name ?? ""),
    role: p.role === "admin" ? "admin" : "customer",
    created_at: String(p.created_at),
    updated_at: String(p.updated_at),
    application_count: appCountMap.get(String(p.id)) ?? 0,
  }));

  const counts = {
    all: allUsers.length,
    customer: allUsers.filter((u) => u.role === "customer").length,
    admin: allUsers.filter((u) => u.role === "admin").length,
  };

  let filtered = allUsers;
  if (params?.role && params.role !== "all") {
    filtered = filtered.filter((u) => u.role === params.role);
  }
  if (params?.query?.trim()) {
    const term = params.query.trim().toLowerCase();
    filtered = filtered.filter(
      (u) =>
        u.username.toLowerCase().includes(term) ||
        u.full_name.toLowerCase().includes(term) ||
        u.phone.toLowerCase().includes(term)
    );
  }

  return { users: filtered, counts };
}

export async function getAdminUserDetail(
  userId: string
): Promise<AdminUserDetail | null> {
  const me = await getCurrentUserWithProfile();
  if (!me || me.role !== "admin") return null;

  const admin = createAdminClient();
  const { data: profile, error } = await admin
    .from("profiles")
    .select("id, username, phone, full_name, role, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error || !profile) return null;

  const { data: apps } = await admin
    .from("applications")
    .select("*")
    .eq("user_id", userId)
    .neq("status", "draft")
    .order("updated_at", { ascending: false });

  const applications = (apps ?? []) as AdminApplication[];
  const appIds = applications.map((a) => a.id);
  const appMap = new Map(applications.map((a) => [a.id, a]));

  let documents: AdminUserDocument[] = [];
  if (appIds.length > 0) {
    const { data: docs } = await admin
      .from("application_documents")
      .select("*")
      .in("application_id", appIds)
      .order("uploaded_at", { ascending: false });

    documents = (docs ?? []).map((d) => {
      const parent = appMap.get(String(d.application_id));
      return {
        ...(d as ApplicationDocument),
        application_reference_no: parent?.reference_no ?? "",
        service_name_snapshot: parent?.service_name_snapshot ?? "",
      };
    });
  }

  return {
    user: {
      id: String(profile.id),
      username: String(profile.username ?? ""),
      phone: String(profile.phone ?? ""),
      full_name: String(profile.full_name ?? ""),
      role: profile.role === "admin" ? "admin" : "customer",
      created_at: String(profile.created_at),
      updated_at: String(profile.updated_at),
      application_count: applications.length,
    },
    applications,
    documents,
  };
}

/* --------------------------------------------------------------------------
   ADMIN STORAGE & USAGE LIMITS
   -------------------------------------------------------------------------- */

const FREE_STORAGE_LIMIT_BYTES = 1024 * 1024 * 1024; // 1 GB
const FREE_DB_LIMIT_BYTES = 500 * 1024 * 1024; // 500 MB
const FREE_MAU_LIMIT = 50_000;

export async function getAdminUsageOverview(): Promise<AdminStorageUsage> {
  const me = await getCurrentUserWithProfile();
  if (!me || me.role !== "admin") {
    return {
      storageBytesUsed: 0,
      storageLimitBytes: FREE_STORAGE_LIMIT_BYTES,
      dbBytesUsed: null,
      dbLimitBytes: FREE_DB_LIMIT_BYTES,
      mauCount: 0,
      mauLimit: FREE_MAU_LIMIT,
      totalUsers: 0,
      maxUsagePercent: 0,
      serverNowMs: Date.now(),
      tableCounts: {
        profiles: 0,
        services: 0,
        categories: 0,
        applications: 0,
        documents: 0,
      },
    };
  }

  const admin = createAdminClient();
  const [
    { data: docSizes },
    { count: profilesCount },
    { count: servicesCount },
    { count: categoriesCount },
    { count: appsCount },
    dbSizeRes,
    authUsersRes,
  ] = await Promise.all([
    admin.from("application_documents").select("size_bytes"),
    admin.from("profiles").select("*", { count: "exact", head: true }),
    admin.from("services").select("*", { count: "exact", head: true }),
    admin.from("categories").select("*", { count: "exact", head: true }),
    admin.from("applications").select("*", { count: "exact", head: true }),
    admin.rpc("get_database_size_bytes"),
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);

  const storageBytesUsed = (docSizes ?? []).reduce(
    (sum, r) => sum + Number(r.size_bytes ?? 0),
    0
  );
  const documentsCount = docSizes?.length ?? 0;

  const dbBytesUsed =
    !dbSizeRes.error && typeof dbSizeRes.data === "number"
      ? dbSizeRes.data
      : !dbSizeRes.error && dbSizeRes.data !== null
      ? Number(dbSizeRes.data)
      : null;

  const serverNowMs = Date.now();
  const thirtyDaysAgoMs = serverNowMs - 30 * 24 * 60 * 60 * 1000;
  const authUsers = authUsersRes.data?.users ?? [];
  const mauCount = authUsers.filter((u) => {
    const lastSignIn = u.last_sign_in_at ? Date.parse(u.last_sign_in_at) : 0;
    return lastSignIn >= thirtyDaysAgoMs;
  }).length;

  const storagePct = (storageBytesUsed / FREE_STORAGE_LIMIT_BYTES) * 100;
  const dbPct =
    dbBytesUsed !== null ? (dbBytesUsed / FREE_DB_LIMIT_BYTES) * 100 : 0;
  const mauPct = (mauCount / FREE_MAU_LIMIT) * 100;
  const maxUsagePercent = Math.max(storagePct, dbPct, mauPct);

  return {
    storageBytesUsed,
    storageLimitBytes: FREE_STORAGE_LIMIT_BYTES,
    dbBytesUsed,
    dbLimitBytes: FREE_DB_LIMIT_BYTES,
    mauCount,
    mauLimit: FREE_MAU_LIMIT,
    totalUsers: profilesCount ?? authUsers.length,
    maxUsagePercent,
    serverNowMs,
    tableCounts: {
      profiles: profilesCount ?? 0,
      services: servicesCount ?? 0,
      categories: categoriesCount ?? 0,
      applications: appsCount ?? 0,
      documents: documentsCount,
    },
  };
}

export async function getAdminAttachments(): Promise<AdminAttachmentItem[]> {
  const me = await getCurrentUserWithProfile();
  if (!me || me.role !== "admin") return [];

  const admin = createAdminClient();
  const [{ data: docs }, { data: apps }] = await Promise.all([
    admin
      .from("application_documents")
      .select("*")
      .order("uploaded_at", { ascending: false }),
    admin
      .from("applications")
      .select("id, reference_no, applicant_name, service_name_snapshot, status"),
  ]);

  const appMap = new Map(
    (apps ?? []).map((a) => [
      String(a.id),
      {
        reference_no: String(a.reference_no ?? ""),
        applicant_name: String(a.applicant_name ?? ""),
        service_name_snapshot: String(a.service_name_snapshot ?? ""),
        status: a.status as DbApplicationStatus,
      },
    ])
  );

  return (docs ?? []).map((d) => {
    const app = appMap.get(String(d.application_id));
    return {
      id: String(d.id),
      application_id: String(d.application_id),
      service_document_id: d.service_document_id
        ? String(d.service_document_id)
        : null,
      application_reference_no: app?.reference_no ?? "—",
      applicant_name: app?.applicant_name ?? "Unknown",
      service_name_snapshot: app?.service_name_snapshot ?? "Service",
      application_status: app?.status ?? "submitted",
      document_name_snapshot: String(d.document_name_snapshot ?? ""),
      storage_path: String(d.storage_path ?? ""),
      file_name: String(d.file_name ?? ""),
      mime_type: String(d.mime_type ?? ""),
      size_bytes: Number(d.size_bytes ?? 0),
      uploaded_at: String(d.uploaded_at),
      source: d.source === "admin" ? "admin" : "customer",
      status_history_id: d.status_history_id ? String(d.status_history_id) : null,
    };
  });
}
