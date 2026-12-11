export type DocumentFormat = "pdf" | "jpg" | "png";
export type ExtraFieldType = "text" | "number" | "date" | "select" | "textarea";

export type DbApplicationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "documents_needed"
  | "processing"
  | "completed"
  | "rejected";

export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_ml: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface RequiredDocument {
  id: string;
  service_id?: string;
  name_en: string;
  name_ml: string;
  description: string;
  is_mandatory: boolean;
  accepted_formats: DocumentFormat[];
  max_size_mb: number;
  sort_order?: number;
}

export interface ExtraField {
  id: string;
  label_en: string;
  label_ml: string;
  type: ExtraFieldType;
  options?: string[];
  is_required: boolean;
}

export interface ServiceFee {
  government_fee: number;
  service_charge: number;
  total: number;
  note: string;
}

export interface Service {
  id: string;
  slug: string;
  name_en: string;
  name_ml: string;
  category_id: string;
  short_description_en: string;
  short_description_ml: string;
  full_description_en: string;
  full_description_ml: string;
  processing_time: string;
  fee: ServiceFee;
  required_documents: RequiredDocument[];
  extra_fields: ExtraField[];
  is_active: boolean;
  is_popular: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type ApplicationDocumentSource = "customer" | "admin";

export interface ApplicationDocument {
  id: string;
  application_id: string;
  service_document_id: string | null;
  document_name_snapshot: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  uploaded_at: string;
  source: ApplicationDocumentSource;
  status_history_id: string | null;
}

export interface StatusHistoryEntry {
  id: string;
  application_id: string;
  status: DbApplicationStatus;
  note: string;
  changed_by: string | null;
  changed_at: string;
}

export interface CustomerApplication {
  id: string;
  reference_no: string;
  user_id: string;
  service_id: string;
  service_name_snapshot: string;
  fee_snapshot: number;
  applicant_name: string;
  applicant_phone: string;
  field_values: Record<string, string>;
  status: DbApplicationStatus;
  note_to_applicant: string;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerApplicationListItem extends CustomerApplication {
  centre_documents?: ApplicationDocument[];
}

export interface AdminApplication extends CustomerApplication {
  internal_note: string;
}

export interface CenterSettings {
  centreName: string;
  centreSubtitle: string;
  location: string;
  address: string;
  landmark: string;
  phone: string;
  phoneHref: string;
  whatsapp: string;
  whatsappHref: string;
  email: string;
  emailHref: string;
  mapUrl: string;
  mapEmbedUrl: string;
  hoursDisplay: string;
  stats: {
    years: string;
    customers: string;
    services: string;
    rating: string;
  };
  googleReviewsUrl: string;
  upiId: string;
  upiPayeeName: string;
}

export interface AdminUserSummary {
  id: string;
  username: string;
  phone: string;
  full_name: string;
  role: "customer" | "admin";
  created_at: string;
  updated_at: string;
  application_count: number;
}

export interface AdminUserDocument extends ApplicationDocument {
  application_reference_no: string;
  service_name_snapshot: string;
}

export interface AdminUserDetail {
  user: AdminUserSummary;
  applications: AdminApplication[];
  documents: AdminUserDocument[];
}

export interface AdminStorageUsage {
  storageBytesUsed: number;
  storageLimitBytes: number;
  dbBytesUsed: number | null;
  dbLimitBytes: number;
  mauCount: number;
  mauLimit: number;
  totalUsers: number;
  maxUsagePercent: number;
  serverNowMs: number;
  tableCounts: {
    profiles: number;
    services: number;
    categories: number;
    applications: number;
    documents: number;
  };
}

export interface AdminAttachmentItem {
  id: string;
  application_id: string;
  service_document_id: string | null;
  application_reference_no: string;
  applicant_name: string;
  service_name_snapshot: string;
  application_status: DbApplicationStatus;
  document_name_snapshot: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  uploaded_at: string;
  source: ApplicationDocumentSource;
  status_history_id: string | null;
}
