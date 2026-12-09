"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ClipboardList,
  ExternalLink,
  FolderKanban,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Tags,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { logoutAction } from "@/app/actions/auth";
import { useAdminUsagePercent } from "@/components/admin/AdminUsageContext";
import { Avatar } from "./DataDisplay";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/services", label: "Services", icon: FolderKanban },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/applications", label: "Applications", icon: ClipboardList },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/limits", label: "Storage & Limits", icon: HardDrive },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export interface AdminShellProps {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminShell({ title, actions, children }: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const maxUsagePercent = useAdminUsagePercent();

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <ul className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);
        const isHighUsageAlert =
          item.href === "/admin/limits" && maxUsagePercent >= 70;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex min-h-11 items-center justify-between gap-2 rounded-sm px-3 py-2 ds-small font-medium transition-colors",
                isHighUsageAlert
                  ? active
                    ? "bg-error-bg text-error font-semibold border border-error/30"
                    : "bg-error-bg/70 text-error font-semibold hover:bg-error-bg"
                  : active
                  ? "bg-primary-100 text-navy font-semibold"
                  : "text-text-muted hover:bg-primary-50 hover:text-navy"
              )}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  size={18}
                  className={
                    isHighUsageAlert
                      ? "text-error"
                      : active
                      ? "text-primary-500"
                      : "text-text-subtle"
                  }
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {isHighUsageAlert && (
                <span className="shrink-0 rounded-pill bg-error px-2 py-0.5 text-[11px] font-bold text-surface">
                  {Math.round(maxUsagePercent)}%
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="min-h-screen bg-surface-alt flex flex-col">
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-border bg-surface p-[var(--space-4)]">
          <div className="space-y-[var(--space-6)]">
            <Link
              href="/admin"
              className="flex items-center gap-2.5 px-2 py-1 text-navy"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-primary-500 text-surface">
                <Building2 size={18} aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <div className="ds-small font-bold">Akshaya Admin</div>
                <div className="ds-caption text-text-muted">Nallumukk</div>
              </div>
            </Link>
            <nav aria-label="Admin navigation">{renderNavLinks()}</nav>
          </div>

          <div className="border-t border-border pt-[var(--space-4)]">
            <Link
              href="/services"
              className="flex min-h-10 items-center justify-between rounded-sm px-3 py-2 ds-small font-medium text-primary-500 hover:bg-primary-50"
            >
              <span>Public Services</span>
              <ExternalLink size={15} aria-hidden="true" />
            </Link>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
          >
            <div
              className="fixed inset-0 bg-[var(--color-overlay)]"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex h-full w-72 flex-col justify-between bg-surface p-[var(--space-4)] shadow-[var(--shadow-md)]">
              <div className="space-y-[var(--space-6)]">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="ds-h5 font-bold text-navy">Akshaya Admin</span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close admin menu"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-pill bg-primary-50 text-navy cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
                <nav aria-label="Mobile admin navigation">
                  {renderNavLinks(() => setDrawerOpen(false))}
                </nav>
              </div>
              <Link
                href="/services"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-11 items-center justify-between rounded-sm border border-border px-3 py-2 ds-small font-medium text-primary-500"
              >
                <span>Public Services</span>
                <ExternalLink size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-[var(--space-4)] border-b border-border bg-surface px-[var(--space-4)] py-[var(--space-3)] sm:px-[var(--space-6)]">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-border bg-surface text-navy lg:hidden cursor-pointer shrink-0"
              >
                <Menu size={18} />
              </button>
              <h1 className="ds-h4 text-navy truncate">{title}</h1>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {actions}
              <form action={logoutAction}>
                <button
                  type="submit"
                  aria-label="Log out"
                  className="inline-flex h-10 items-center gap-1.5 rounded-pill border border-border bg-surface px-3 ds-caption font-semibold text-navy hover:bg-primary-50 cursor-pointer"
                >
                  <LogOut size={14} aria-hidden="true" />
                  <span className="hidden sm:inline">Log out</span>
                </button>
              </form>
              <Avatar initials="AD" alt="Admin User" size="sm" />
            </div>
          </header>

          <main className="flex-1 p-[var(--space-4)] sm:p-[var(--space-6)] lg:p-[var(--space-8)] max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
