"use client";

import React, { useEffect } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Inbox,
  Info,
  Loader2,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

export type SemanticType = "success" | "warning" | "error" | "info";

const ALERT_STYLES: Record<
  SemanticType,
  { container: string; icon: React.ReactNode; titleColor: string }
> = {
  success: {
    container: "bg-success-bg border-success/25",
    titleColor: "text-success",
    icon: <CheckCircle2 size={18} className="text-success shrink-0" aria-hidden="true" />,
  },
  warning: {
    container: "bg-warning-bg border-warning/25",
    titleColor: "text-warning",
    icon: <AlertTriangle size={18} className="text-warning shrink-0" aria-hidden="true" />,
  },
  error: {
    container: "bg-error-bg border-error/25",
    titleColor: "text-error",
    icon: <AlertCircle size={18} className="text-error shrink-0" aria-hidden="true" />,
  },
  info: {
    container: "bg-info-bg border-info/25",
    titleColor: "text-info",
    icon: <Info size={18} className="text-info shrink-0" aria-hidden="true" />,
  },
};

export interface AlertProps {
  variant?: SemanticType;
  title: string;
  description?: string;
  onClose?: () => void;
  className?: string;
}

export function Alert({
  variant = "info",
  title,
  description,
  onClose,
  className,
}: AlertProps) {
  const style = ALERT_STYLES[variant];
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start justify-between gap-[var(--space-3)] rounded-md border p-[var(--space-4)]",
        style.container,
        className
      )}
    >
      <div className="flex items-start gap-[var(--space-3)]">
        <div className="mt-0.5">{style.icon}</div>
        <div>
          <div className={cn("ds-small font-semibold", style.titleColor)}>
            {title}
          </div>
          {description && (
            <p className="ds-small text-text mt-0.5">{description}</p>
          )}
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss alert"
          className="rounded-sm p-1 text-text-muted hover:bg-surface/60 hover:text-navy cursor-pointer"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export interface ToastProps {
  variant?: SemanticType;
  message: string;
  onClose?: () => void;
  className?: string;
}

export function Toast({
  variant = "info",
  message,
  onClose,
  className,
}: ToastProps) {
  const style = ALERT_STYLES[variant];
  return (
    <div
      role="status"
      className={cn(
        "inline-flex items-center gap-[var(--space-3)] rounded-pill border border-border bg-surface px-4 py-2.5 shadow-[var(--shadow-md)]",
        className
      )}
    >
      {style.icon}
      <span className="ds-small font-medium text-text">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="rounded-pill p-1 text-text-muted hover:bg-surface-alt hover:text-navy cursor-pointer"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Modal({ open, onClose, title, children, footer }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-[var(--space-4)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-[var(--color-overlay)] transition-opacity duration-[var(--duration-base)]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-lg bg-surface p-[var(--space-6)] shadow-[var(--shadow-md)]">
        <div className="flex items-center justify-between gap-[var(--space-4)] mb-[var(--space-4)]">
          <h3 id="modal-title" className="ds-h4 text-text">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-pill text-text-muted hover:bg-primary-50 hover:text-navy cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="ds-body text-text-muted">{children}</div>
        {footer && (
          <div className="mt-[var(--space-6)] flex items-center justify-end gap-[var(--space-3)]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export interface TooltipProps {
  content: string;
  children: React.ReactNode;
  className?: string;
}

export function Tooltip({ content, children, className }: TooltipProps) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-navy px-2.5 py-1.5 ds-caption text-surface opacity-0 transition-opacity duration-[var(--duration-fast)] group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {content}
      </span>
    </span>
  );
}

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  className,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <div className="mb-1.5 flex items-center justify-between ds-small">
          <span className="font-medium text-text">{label}</span>
          <span className="text-text-muted">{pct}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full overflow-hidden rounded-pill bg-primary-100"
      >
        <div
          className="h-full rounded-pill bg-primary-500 transition-all duration-[var(--duration-base)]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export interface StepItem {
  label: string;
  description?: string;
  status: "completed" | "active" | "upcoming";
}

export function Stepper({
  steps,
  className,
}: {
  steps: StepItem[];
  className?: string;
}) {
  return (
    <ol
      className={cn(
        "flex flex-col gap-[var(--space-4)] sm:flex-row sm:items-start sm:justify-between",
        className
      )}
    >
      {steps.map((step, idx) => {
        const isLast = idx === steps.length - 1;
        return (
          <li
            key={idx}
            className={cn("flex flex-1 items-start gap-3", !isLast && "sm:pr-4")}
          >
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-pill ds-small font-semibold",
                  step.status === "completed" && "bg-primary-500 text-surface",
                  step.status === "active" &&
                    "bg-navy text-surface ring-4 ring-primary-100",
                  step.status === "upcoming" &&
                    "border border-border-strong bg-surface text-text-muted"
                )}
              >
                {step.status === "completed" ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  idx + 1
                )}
              </div>
            </div>
            <div className="flex-1 pt-0.5">
              <div
                className={cn(
                  "ds-small font-semibold",
                  step.status === "upcoming" ? "text-text-muted" : "text-text"
                )}
              >
                {step.label}
              </div>
              {step.description && (
                <div className="ds-caption text-text-muted mt-0.5">
                  {step.description}
                </div>
              )}
            </div>
            {!isLast && (
              <div
                aria-hidden="true"
                className={cn(
                  "hidden sm:block mt-4 h-0.5 flex-1 rounded-pill",
                  step.status === "completed" ? "bg-primary-500" : "bg-border"
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Spinner({
  size = 24,
  label = "Loading",
  className,
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <span role="status" aria-label={label} className={cn("inline-flex", className)}>
      <Loader2
        size={size}
        className="animate-spin text-primary-500"
        aria-hidden="true"
      />
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-sm bg-primary-100/70", className)}
    />
  );
}

export interface EmptyStateProps {
  title: string;
  description: string;
  ctaLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  ctaLabel,
  onAction,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-border bg-surface-alt px-[var(--space-6)] py-[var(--space-12)] text-center",
        className
      )}
    >
      <div className="mb-[var(--space-4)] flex h-12 w-12 items-center justify-center rounded-pill bg-primary-100 text-primary-500">
        {icon ?? <Inbox size={22} aria-hidden="true" />}
      </div>
      <h3 className="ds-h5 text-text mb-1">{title}</h3>
      <p className="ds-small text-text-muted max-w-sm mb-[var(--space-6)]">
        {description}
      </p>
      {ctaLabel && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}
