import type { ApplicationStatus } from "@/components/ui/Badge";

export type DocumentFormat = "pdf" | "jpg" | "png";
export type ExtraFieldType = "text" | "number" | "date" | "select" | "textarea";

export interface Category {
  id: string;
  name_en: string;
  name_ml: string;
  icon: string;
  sort_order: number;
}

export interface RequiredDocument {
  id: string;
  name_en: string;
  name_ml: string;
  description: string;
  is_mandatory: boolean;
  accepted_formats: DocumentFormat[];
  max_size_mb: number;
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
  created_at: string;
  updated_at: string;
}

export interface ApplicationDocument {
  document_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  preview_url?: string;
  uploaded_at: string;
}

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  note: string;
  changed_at: string;
  changed_by: string;
}

export interface Application {
  id: string;
  reference_no: string;
  service_id: string;
  applicant: {
    name: string;
    phone: string;
    email: string;
  };
  field_values: Record<string, string>;
  documents: ApplicationDocument[];
  status: ApplicationStatus;
  status_history: StatusHistoryEntry[];
  admin_note_to_applicant: string;
  internal_note: string;
  created_at: string;
  updated_at: string;
}
