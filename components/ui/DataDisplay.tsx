"use client";

import React, { useState } from "react";
import { ChevronDown, MoreHorizontal, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, ButtonLink } from "./Button";
import { StatusBadge, StatusVariant } from "./Badge";

export interface TableRowData {
  id: string;
  title: string;
  category: string;
  date: string;
  status: { label: string; variant: StatusVariant };
}

export function DataTable({
  rows,
  className,
}: {
  rows: TableRowData[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full overflow-x-auto rounded-md border border-border bg-surface",
        className
      )}
    >
      <table className="w-full min-w-[540px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border bg-primary-50/70">
            <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase tracking-wider">
              Item Title
            </th>
            <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase tracking-wider">
              Category
            </th>
            <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase tracking-wider">
              Date
            </th>
            <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase tracking-wider">
              Status
            </th>
            <th className="px-4 py-3 ds-caption font-semibold text-navy uppercase tracking-wider text-right">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr
              key={row.id}
              className={cn(
                "border-b border-border last:border-b-0 transition-colors hover:bg-primary-50/30",
                idx % 2 === 1 && "bg-surface-alt/70"
              )}
            >
              <td className="px-4 py-3.5 ds-small font-medium text-text">
                {row.title}
              </td>
              <td className="px-4 py-3.5 ds-small text-text-muted">
                {row.category}
              </td>
              <td className="px-4 py-3.5 ds-small text-text-muted">
                {row.date}
              </td>
              <td className="px-4 py-3.5">
                <StatusBadge variant={row.status.variant}>
                  {row.status.label}
                </StatusBadge>
              </td>
              <td className="px-4 py-3.5 text-right">
                <button
                  type="button"
                  aria-label={`Actions for ${row.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-pill text-text-muted hover:bg-primary-50 hover:text-navy cursor-pointer"
                >
                  <MoreHorizontal size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface IconListItem {
  icon: React.ReactNode;
  title: string;
  description?: string;
}

export function IconList({
  items,
  className,
}: {
  items: IconListItem[];
  className?: string;
}) {
  return (
    <ul className={cn("space-y-[var(--space-4)]", className)}>
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start gap-[var(--space-3)]">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-primary-50 text-primary-500">
            {item.icon}
          </span>
          <div>
            <div className="ds-small font-semibold text-text">{item.title}</div>
            {item.description && (
              <p className="ds-small text-text-muted">{item.description}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export interface AccordionItemData {
  id: string;
  title: string;
  content: React.ReactNode;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
}

export function Accordion({
  items,
  defaultOpenId,
  className,
}: {
  items: AccordionItemData[];
  defaultOpenId?: string;
  className?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(
    defaultOpenId ?? items[0]?.id ?? null
  );

  return (
    <div className={cn("space-y-[var(--space-3)]", className)}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className={cn(
              "rounded-md transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)]",
              isOpen
                ? "bg-primary-100 border border-transparent"
                : "bg-surface border border-border"
            )}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-4)] text-left cursor-pointer"
            >
              <span className="ds-h5 text-navy">{item.title}</span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className={cn(
                  "shrink-0 text-navy transition-transform duration-[var(--duration-base)]",
                  isOpen && "rotate-180"
                )}
              />
            </button>

            {isOpen && (
              <div className="px-[var(--space-6)] pb-[var(--space-6)] pt-0">
                <div className="ds-body text-text-muted mb-[var(--space-4)]">
                  {item.content}
                </div>
                {item.ctaLabel && item.ctaHref ? (
                  <ButtonLink
                    variant="outline-pill"
                    size="sm"
                    href={item.ctaHref}
                  >
                    {item.ctaLabel}
                  </ButtonLink>
                ) : item.ctaLabel ? (
                  <Button
                    variant="outline-pill"
                    size="sm"
                    onClick={item.onCtaClick}
                  >
                    {item.ctaLabel}
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export type AvatarSize = "sm" | "md" | "lg" | "xl";

const AVATAR_SIZES: Record<AvatarSize, string> = {
  sm: "h-8 w-8 ds-caption",
  md: "h-10 w-10 ds-small",
  lg: "h-12 w-12 ds-body",
  xl: "h-14 w-14 ds-h5",
};

export function Avatar({
  initials = "AK",
  alt = "Avatar",
  size = "md",
  className,
}: {
  initials?: string;
  alt?: string;
  size?: AvatarSize;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={cn(
        "inline-flex items-center justify-center rounded-pill bg-primary-100 font-semibold text-primary-700 ring-2 ring-surface shrink-0",
        AVATAR_SIZES[size],
        className
      )}
    >
      {initials}
    </span>
  );
}

export function AvatarStack({
  caption = "4.9/5 rating from 2,400+ citizens",
  className,
}: {
  caption?: string;
  className?: string;
}) {
  const avatars = [
    { initials: "AR", bg: "bg-primary-100 text-primary-700" },
    { initials: "MK", bg: "bg-primary-200 text-primary-800" },
    { initials: "SN", bg: "bg-primary-500 text-surface" },
    { initials: "DP", bg: "bg-navy text-surface" },
  ];

  return (
    <div className={cn("inline-flex flex-wrap items-center gap-[var(--space-3)]", className)}>
      <div className="flex -space-x-2.5">
        {avatars.map((a, i) => (
          <Avatar
            key={i}
            initials={a.initials}
            alt={`User avatar ${i + 1}`}
            size="md"
            className={a.bg}
          />
        ))}
      </div>
      <div className="flex flex-col">
        <div className="flex items-center gap-0.5 text-warning" aria-label="5 out of 5 stars">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={14} className="fill-warning text-warning" aria-hidden="true" />
          ))}
        </div>
        <span className="ds-caption text-text-muted">{caption}</span>
      </div>
    </div>
  );
}

export function Divider({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  if (!label) {
    return <hr className={cn("border-t border-border", className)} />;
  }
  return (
    <div className={cn("flex items-center gap-[var(--space-4)]", className)}>
      <div className="h-px flex-1 bg-border" />
      <span className="ds-caption text-text-muted">{label}</span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}
