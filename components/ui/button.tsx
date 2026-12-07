"use client";

import React from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "icon"
  | "outline-pill";

export type ButtonSize = "sm" | "md" | "lg";
export type ButtonStatePreview = "default" | "hover" | "active" | "focus";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Used in the design system showcase to render static interactive states */
  forceState?: ButtonStatePreview;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-10 h-10 px-4 text-[length:var(--text-small)] gap-[var(--space-2)]",
  md: "min-h-12 h-12 px-5 text-[length:var(--text-body)] gap-[var(--space-3)]",
  lg: "min-h-13 h-13 px-6 text-[length:var(--text-body-l)] gap-[var(--space-3)]",
};

const ICON_ONLY_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 w-9 p-0",
  md: "h-11 w-11 p-0",
  lg: "h-13 w-13 p-0",
};

const PRIMARY_CIRCLE_SIZE: Record<ButtonSize, string> = {
  sm: "h-6 w-6",
  md: "h-7 w-7",
  lg: "h-8 w-8",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled = false,
      forceState = "default",
      icon,
      children,
      className,
      type = "button",
      ...props
    },
    ref
  ) {
    const isDisabled = disabled || loading;
    const isIconOnly = variant === "icon";

    const baseClasses =
      "group inline-flex items-center justify-center font-medium rounded-pill select-none whitespace-nowrap transition-all duration-[var(--duration-fast)] ease-[var(--ease-out)] cursor-pointer disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-primary-500 focus-visible:outline-offset-[var(--focus-ring-offset)]";

    const variantClasses: Record<ButtonVariant, string> = {
      primary: cn(
        "bg-navy text-surface pr-2",
        "hover:bg-navy-hover hover:-translate-y-0.5",
        "active:bg-navy-active active:translate-y-0",
        forceState === "hover" && "bg-navy-hover -translate-y-0.5",
        forceState === "active" && "bg-navy-active translate-y-0"
      ),
      secondary: cn(
        "bg-primary-500 text-surface",
        "hover:bg-primary-600 hover:-translate-y-0.5",
        "active:bg-primary-700 active:translate-y-0",
        forceState === "hover" && "bg-primary-600 -translate-y-0.5",
        forceState === "active" && "bg-primary-700 translate-y-0"
      ),
      outline: cn(
        "border border-border-strong bg-surface text-navy",
        "hover:border-primary-400 hover:bg-primary-50",
        "active:bg-primary-100",
        forceState === "hover" && "border-primary-400 bg-primary-50",
        forceState === "active" && "bg-primary-100"
      ),
      ghost: cn(
        "bg-transparent text-primary-500",
        "hover:bg-primary-50 hover:text-primary-600",
        "active:bg-primary-100 active:text-primary-700",
        forceState === "hover" && "bg-primary-50 text-primary-600",
        forceState === "active" && "bg-primary-100 text-primary-700"
      ),
      icon: cn(
        "border border-border bg-surface text-navy",
        "hover:border-primary-300 hover:bg-primary-50 hover:text-primary-600",
        "active:bg-primary-100",
        forceState === "hover" &&
          "border-primary-300 bg-primary-50 text-primary-600",
        forceState === "active" && "bg-primary-100"
      ),
      "outline-pill": cn(
        "border border-border-strong bg-surface text-navy",
        "hover:border-navy hover:bg-primary-50",
        "active:bg-primary-100",
        forceState === "hover" && "border-navy bg-primary-50",
        forceState === "active" && "bg-primary-100"
      ),
    };

    const focusPreviewClass =
      forceState === "focus"
        ? "outline-[length:var(--focus-ring-width)] outline-solid outline-primary-500 outline-offset-[var(--focus-ring-offset)]"
        : "";

    const arrowSize = size === "sm" ? 14 : 16;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          baseClasses,
          isIconOnly ? ICON_ONLY_SIZE_CLASSES[size] : SIZE_CLASSES[size],
          variant === "primary" && size === "sm" && "pr-1.5",
          variant === "primary" && size === "lg" && "pr-2.5",
          variantClasses[variant],
          focusPreviewClass,
          className
        )}
        {...props}
      >
        {loading && (
          <Loader2
            size={arrowSize}
            className="animate-spin shrink-0"
            aria-hidden="true"
          />
        )}

        {isIconOnly ? (
          !loading && (icon ?? <ArrowRight size={arrowSize} aria-hidden="true" />)
        ) : (
          <>
            <span>{children}</span>
            {variant === "primary" && (
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex items-center justify-center rounded-pill bg-surface text-navy shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]",
                  PRIMARY_CIRCLE_SIZE[size],
                  "group-hover:translate-x-0.5 group-hover:-rotate-12",
                  forceState === "hover" && "translate-x-0.5 -rotate-12"
                )}
              >
                <ArrowRight size={arrowSize} />
              </span>
            )}
            {variant === "outline-pill" && !loading && (
              <ArrowRight
                size={arrowSize}
                aria-hidden="true"
                className={cn(
                  "shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]",
                  "group-hover:translate-x-0.5",
                  forceState === "hover" && "translate-x-0.5"
                )}
              />
            )}
          </>
        )}
      </button>
    );
  }
);

export interface ButtonLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Anchor link styled identically to Button for tel:, wa.me, internal anchors, and external portals.
 */
export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  children,
  className,
  ...props
}: ButtonLinkProps) {
  const isIconOnly = variant === "icon";
  const arrowSize = size === "sm" ? 14 : 16;

  const baseClasses =
    "group inline-flex items-center justify-center font-medium rounded-pill select-none whitespace-nowrap transition-all duration-[var(--duration-fast)] ease-[var(--ease-out)] focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-primary-500 focus-visible:outline-offset-[var(--focus-ring-offset)]";

  const variantClasses: Record<ButtonVariant, string> = {
    primary: "bg-navy text-surface pr-2 hover:bg-navy-hover hover:-translate-y-0.5 active:bg-navy-active active:translate-y-0",
    secondary: "bg-primary-500 text-surface hover:bg-primary-600 hover:-translate-y-0.5 active:bg-primary-700 active:translate-y-0",
    outline: "border border-border-strong bg-surface text-navy hover:border-primary-400 hover:bg-primary-50 active:bg-primary-100",
    ghost: "bg-transparent text-primary-500 hover:bg-primary-50 hover:text-primary-600 active:bg-primary-100 active:text-primary-700",
    icon: "border border-border bg-surface text-navy hover:border-primary-300 hover:bg-primary-50 hover:text-primary-600 active:bg-primary-100",
    "outline-pill": "border border-border-strong bg-surface text-navy hover:border-navy hover:bg-primary-50 active:bg-primary-100",
  };

  return (
    <a
      className={cn(
        baseClasses,
        isIconOnly ? ICON_ONLY_SIZE_CLASSES[size] : SIZE_CLASSES[size],
        variant === "primary" && size === "sm" && "pr-1.5",
        variant === "primary" && size === "lg" && "pr-2.5",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {isIconOnly ? (
        icon ?? <ArrowRight size={arrowSize} aria-hidden="true" />
      ) : (
        <>
          <span>{children}</span>
          {variant === "primary" && (
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex items-center justify-center rounded-pill bg-surface text-navy shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-rotate-12",
                PRIMARY_CIRCLE_SIZE[size]
              )}
            >
              <ArrowRight size={arrowSize} />
            </span>
          )}
          {variant === "outline-pill" && (
            <ArrowRight
              size={arrowSize}
              aria-hidden="true"
              className="shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5"
            />
          )}
        </>
      )}
    </a>
  );
}
