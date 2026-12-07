import type { Metadata } from "next";
import { DesignSystemClient } from "@/components/design-system/DesignSystemClient";
import { SidebarNav } from "@/components/design-system/ShowcaseHelpers";

export const metadata: Metadata = {
  title: "Design System v1.0 | Akshaya Centre",
  description: "Design system and component showcase for Akshaya Centre.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="ds-container py-[var(--space-6)] lg:py-[var(--space-12)]">
        <div className="flex flex-col gap-[var(--space-8)] lg:flex-row lg:items-start">
          <SidebarNav />
          <main className="min-w-0 flex-1">
            <DesignSystemClient />
          </main>
        </div>
      </div>
    </div>
  );
}
