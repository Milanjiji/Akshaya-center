"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { updateApplicationStatusAction } from "@/app/actions/applications";
import type { DbApplicationStatus } from "@/types/models";
import { cn } from "@/lib/cn";

const QUICK_STATUS_OPTIONS: Array<{
  value: DbApplicationStatus;
  label: string;
}> = [
  { value: "submitted", label: "Pending (New)" },
  { value: "under_review", label: "Under Review" },
  { value: "documents_needed", label: "Documents Needed" },
  { value: "processing", label: "Processing" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
];

export function AdminQuickStatusSelect({
  applicationId,
  currentStatus,
  noteToApplicant,
  internalNote,
}: {
  applicationId: string;
  currentStatus: DbApplicationStatus;
  noteToApplicant: string;
  internalNote: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<DbApplicationStatus>(currentStatus);
  const [updating, setUpdating] = useState(false);

  const handleChange = async (next: DbApplicationStatus) => {
    setStatus(next);
    setUpdating(true);
    await updateApplicationStatusAction({
      id: applicationId,
      status: next,
      note_to_applicant: noteToApplicant,
      internal_note: internalNote,
    });
    setUpdating(false);
    router.refresh();
  };

  const isPending = status === "submitted";

  return (
    <div className="relative inline-block">
      <select
        aria-label="Change application status"
        value={status}
        disabled={updating}
        onChange={(e) => handleChange(e.target.value as DbApplicationStatus)}
        className={cn(
          "h-9 appearance-none rounded-pill border pl-3 pr-8 ds-caption font-semibold outline-none cursor-pointer transition-colors disabled:opacity-50",
          isPending
            ? "border-warning bg-warning-bg text-warning"
            : "border-primary-200 bg-primary-50 text-navy hover:border-primary-400"
        )}
      >
        {QUICK_STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={13}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2",
          isPending ? "text-warning" : "text-navy"
        )}
      />
    </div>
  );
}
