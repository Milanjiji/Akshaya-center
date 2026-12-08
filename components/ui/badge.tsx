import React from "react";
import { cn } from "@/lib/cn";

export interface SectionBadgeProps {
  children: React.ReactNode;
  dotColor?: "primary" | "accent";
  className?: string;
}

/**
 * Small pill badge with light border, coloured dot, and short label.
 */
export function SectionBadge({
  children,
  dotColor = "primary",
  className,
}: SectionBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[var(--space-2)] rounded-pill border border-border bg-surface px-3.5 py-1.5 ds-overline text-navy",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-2 w-2 rounded-pill shrink-0",
          dotColor === "accent" ? "bg-accent" : "bg-primary-500"
        )}
      />
      <span>{children}</span>
    </span>
  );
}

export type StatusVariant =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "primary"
  | "accent";

export interface StatusBadgeProps {
  variant?: StatusVariant;
  children: React.ReactNode;
  showDot?: boolean;
  className?: string;
}

const STATUS_STYLES: Record<StatusVariant, { badge: string; dot: string }> = {
  success: {
    badge: "bg-success-bg text-success",
    dot: "bg-success",
  },
  warning: {
    badge: "bg-warning-bg text-warning",
    dot: "bg-warning",
  },
  error: {
    badge: "bg-error-bg text-error",
    dot: "bg-error",
  },
  info: {
    badge: "bg-info-bg text-info",
    dot: "bg-info",
  },
  primary: {
    badge: "bg-primary-100 text-primary-700",
    dot: "bg-primary-500",
  },
  accent: {
    badge: "bg-accent/15 text-primary-800",
    dot: "bg-accent",
  },
};

export type ApplicationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "documents_needed"
  | "processing"
  | "completed"
  | "rejected"
  | "Submitted"
  | "Under Review"
  | "Documents Needed"
  | "Processing"
  | "Completed"
  | "Rejected";

const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { variant: StatusVariant; label: string }
> = {
  draft: { variant: "info", label: "Draft" },
  submitted: { variant: "info", label: "Submitted" },
  under_review: { variant: "primary", label: "Under Review" },
  documents_needed: { variant: "warning", label: "Documents Needed" },
  processing: { variant: "accent", label: "Processing" },
  completed: { variant: "success", label: "Completed" },
  rejected: { variant: "error", label: "Rejected" },
  Submitted: { variant: "info", label: "Submitted" },
  "Under Review": { variant: "primary", label: "Under Review" },
  "Documents Needed": { variant: "warning", label: "Documents Needed" },
  Processing: { variant: "accent", label: "Processing" },
  Completed: { variant: "success", label: "Completed" },
  Rejected: { variant: "error", label: "Rejected" },
};

/**
 * Consistent application status badge mapped once in the design system.
 */
export function ApplicationStatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus;
  className?: string;
}) {
  const meta = APPLICATION_STATUS_META[status] ?? {
    variant: "info" as StatusVariant,
    label: status,
  };
  return (
    <StatusBadge variant={meta.variant} className={className}>
      {meta.label}
    </StatusBadge>
  );
}

/**
 * Semantic status pill badge (Approved, Pending, Rejected, In Review).
 */
export function StatusBadge({
  variant = "info",
  children,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const styles = STATUS_STYLES[variant];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-3 py-1 ds-caption font-medium",
        styles.badge,
        className
      )}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 rounded-pill shrink-0", styles.dot)}
        />
      )}
      <span>{children}</span>
    </span>
  );
}

export interface CounterBadgeProps {
  count: number | string;
  variant?: "tint" | "solid";
  className?: string;
}

/**
 * Compact numeric counter badge.
 */
export function CounterBadge({
  count,
  variant = "tint",
  className,
}: CounterBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-pill ds-caption font-semibold",
        variant === "solid"
          ? "bg-primary-500 text-surface"
          : "bg-primary-100 text-primary-700",
        className
      )}
    >
      {count}
    </span>
  );
}
