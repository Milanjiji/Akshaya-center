"use client";

import React from "react";
import { cn } from "@/lib/cn";

export interface DesignSystemSectionItem {
  id: string;
  label: string;
}

export const DESIGN_SYSTEM_SECTIONS: DesignSystemSectionItem[] = [
  { id: "header", label: "01. Header" },
  { id: "colours", label: "02. Colour Palette" },
  { id: "typography", label: "03. Typography" },
  { id: "spacing-radius", label: "04. Spacing & Radius" },
  { id: "buttons", label: "05. Buttons" },
  { id: "badges", label: "06. Badges & Tags" },
  { id: "navigation", label: "07. Navigation" },
  { id: "forms", label: "08. Form Elements" },
  { id: "cards", label: "09. Cards" },
  { id: "patterns", label: "10. Section Patterns" },
  { id: "feedback", label: "11. Feedback & Overlays" },
  { id: "data-display", label: "12. Data Display" },
  { id: "icons", label: "13. Icons" },
  { id: "dos-donts", label: "14. Do's & Don'ts" },
];

export function ShowcaseBlock({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="ds-caption font-medium text-text-muted">{label}</div>
      <div>{children}</div>
    </div>
  );
}

export function SectionTitle({
  id,
  number,
  title,
}: {
  id: string;
  number: string;
  title: string;
}) {
  return (
    <div
      id={id}
      className="scroll-mt-20 lg:scroll-mt-8 border-b border-border pb-[var(--space-4)] mb-[var(--space-8)] flex items-baseline gap-[var(--space-3)]"
    >
      <span className="ds-caption font-semibold text-primary-500">{number}</span>
      <h2 className="ds-h2 text-text">{title}</h2>
    </div>
  );
}

export function SidebarNav() {
  return (
    <>
      {/* Mobile top anchor bar */}
      <nav
        aria-label="Design system sections"
        className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm lg:hidden"
      >
        <div className="flex items-center gap-1.5 overflow-x-auto px-4 py-2.5">
          {DESIGN_SYSTEM_SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="shrink-0 rounded-pill border border-border bg-surface px-3 py-1.5 ds-caption font-medium text-text-muted hover:border-primary-300 hover:bg-primary-50 hover:text-navy transition-colors"
            >
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Desktop sticky left sidebar */}
      <aside className="hidden lg:block w-60 shrink-0">
        <nav
          aria-label="Design system sections"
          className="sticky top-8 rounded-lg border border-border bg-surface p-[var(--space-4)]"
        >
          <div className="px-3 pb-2 mb-2 border-b border-border ds-caption font-semibold text-navy uppercase tracking-wider">
            Contents
          </div>
          <ul className="space-y-0.5">
            {DESIGN_SYSTEM_SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="block rounded-sm px-3 py-1.5 ds-small text-text-muted hover:bg-primary-50 hover:text-navy transition-colors"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
