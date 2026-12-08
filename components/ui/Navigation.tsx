"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Building2,
  Phone,
  MessageCircle,
  MapPin,
  User,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { logoutAction } from "@/app/actions/auth";
import { Button, ButtonLink } from "./Button";

export interface NavbarUser {
  username: string;
  role: "customer" | "admin";
}

export interface NavbarAuthLabels {
  login: string;
  signup: string;
  myApplications: string;
  adminPanel: string;
  logout: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: Array<{ label: string; href: string }>;
}

export interface NavbarProps {
  brandName?: string;
  brandSubtitle?: string;
  items?: NavItem[];
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  languageToggleLabel?: string;
  onToggleLocale?: () => void;
  openMenuLabel?: string;
  closeMenuLabel?: string;
  user?: NavbarUser | null;
  authLabels?: NavbarAuthLabels;
  authSlot?: React.ReactNode;
  className?: string;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: "Nav Link", href: "#nav-1" },
  { label: "Nav Link", href: "#nav-2" },
  {
    label: "All Pages",
    href: "#pages",
    children: [
      { label: "Dropdown Item 1", href: "#item-1" },
      { label: "Dropdown Item 2", href: "#item-2" },
      { label: "Dropdown Item 3", href: "#item-3" },
    ],
  },
  { label: "Nav Link", href: "#nav-4" },
];

const DEFAULT_AUTH_LABELS: NavbarAuthLabels = {
  login: "Log in",
  signup: "Create account",
  myApplications: "My Applications",
  adminPanel: "Admin panel",
  logout: "Log out",
};

export function Navbar({
  brandName = "Akshaya Centre",
  brandSubtitle,
  items = DEFAULT_NAV_ITEMS,
  ctaLabel,
  ctaHref,
  onCtaClick,
  languageToggleLabel,
  onToggleLocale,
  openMenuLabel = "Open menu",
  closeMenuLabel = "Close menu",
  user,
  authLabels = DEFAULT_AUTH_LABELS,
  authSlot,
  className,
}: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(null);
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setDropdownOpen(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className={cn("w-full", className)}>
      <nav
        ref={navRef}
        aria-label="Primary navigation"
        className="flex items-center justify-between gap-2 rounded-pill bg-primary-100 px-3 py-2 sm:px-4 min-w-0"
      >
        {/* Left: Logo in rounded square + bold wordmark */}
        <Link
          href="/"
          className="flex min-h-12 shrink-0 items-center gap-2.5 rounded-pill px-1.5 py-1 text-navy"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary-500 text-surface">
            <Building2 size={18} aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight min-w-0">
            <span className="ds-h5 font-bold tracking-tight truncate max-w-[160px] sm:max-w-none">
              {brandName}
            </span>
            {brandSubtitle && (
              <span className="ds-caption text-text-muted truncate">
                {brandSubtitle}
              </span>
            )}
          </span>
        </Link>

        {/* Centre: Desktop links */}
        <ul className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-0.5 xl:gap-1">
          {items.map((item, idx) => {
            const hasChildren = Boolean(item.children?.length);
            const isOpen = dropdownOpen === `${item.label}-${idx}`;
            return (
              <li key={`${item.label}-${idx}`} className="relative shrink-0">
                {hasChildren ? (
                  <>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      onClick={() =>
                        setDropdownOpen(isOpen ? null : `${item.label}-${idx}`)
                      }
                      className="inline-flex min-h-10 items-center gap-1 rounded-pill px-2.5 xl:px-3.5 py-2 ds-small font-medium text-navy transition-colors hover:bg-surface/60 cursor-pointer whitespace-nowrap"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={15}
                        aria-hidden="true"
                        className={cn(
                          "transition-transform duration-[var(--duration-fast)]",
                          isOpen && "rotate-180"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div
                        role="menu"
                        className="absolute left-0 top-full z-30 mt-2 min-w-48 rounded-md border border-border bg-surface p-1.5 shadow-[var(--shadow-md)]"
                      >
                        {item.children!.map((child, childIdx) => (
                          <a
                            key={`${child.href}-${child.label}-${childIdx}`}
                            href={child.href}
                            role="menuitem"
                            onClick={() => setDropdownOpen(null)}
                            className="block rounded-sm px-3 py-2.5 ds-small text-text transition-colors hover:bg-primary-50 hover:text-primary-600"
                          >
                            {child.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <a
                    href={item.href}
                    className="inline-flex min-h-10 items-center rounded-pill px-2.5 xl:px-3.5 py-2 ds-small font-medium text-navy transition-colors hover:bg-surface/60 whitespace-nowrap"
                  >
                    {item.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        {/* Right: Language toggle + Auth + CTA (desktop) + Hamburger (mobile) */}
        <div className="flex shrink-0 items-center gap-2">
          {languageToggleLabel && onToggleLocale && (
            <button
              type="button"
              onClick={onToggleLocale}
              aria-label="Toggle language"
              className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-pill border border-primary-200 bg-surface px-3.5 ds-small font-semibold text-navy transition-colors hover:bg-primary-50 cursor-pointer"
            >
              {languageToggleLabel}
            </button>
          )}

          {authSlot ? (
            authSlot
          ) : user ? (
            <div className="relative hidden lg:block">
              <button
                type="button"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                onClick={() => setUserMenuOpen((o) => !o)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-primary-200 bg-surface px-3.5 py-1.5 ds-small font-semibold text-navy hover:bg-primary-50 cursor-pointer"
              >
                <User size={15} className="text-primary-500" aria-hidden="true" />
                <span className="max-w-[110px] truncate">{user.username}</span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={cn(
                    "transition-transform duration-[var(--duration-fast)]",
                    userMenuOpen && "rotate-180"
                  )}
                />
              </button>
              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-30 mt-2 min-w-48 rounded-md border border-border bg-surface p-1.5 shadow-[var(--shadow-md)]"
                >
                  <a
                    href="/account"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-sm px-3 py-2.5 ds-small text-text hover:bg-primary-50 hover:text-primary-600"
                  >
                    <User size={15} aria-hidden="true" />
                    <span>{authLabels.myApplications}</span>
                  </a>
                  {user.role === "admin" && (
                    <a
                      href="/admin"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 rounded-sm px-3 py-2.5 ds-small text-text hover:bg-primary-50 hover:text-primary-600"
                    >
                      <ShieldCheck size={15} aria-hidden="true" />
                      <span>{authLabels.adminPanel}</span>
                    </a>
                  )}
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex w-full items-center gap-2 rounded-sm px-3 py-2.5 ds-small text-error hover:bg-error-bg cursor-pointer text-left"
                    >
                      <LogOut size={15} aria-hidden="true" />
                      <span>{authLabels.logout}</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <a
              href="/login"
              className="hidden lg:inline-flex min-h-10 items-center rounded-pill px-3 py-2 ds-small font-semibold text-navy hover:bg-surface/60 whitespace-nowrap"
            >
              {authLabels.login}
            </a>
          )}

          {ctaLabel && (
            <div className="hidden lg:block">
              {ctaHref ? (
                <ButtonLink variant="primary" size="sm" href={ctaHref}>
                  {ctaLabel}
                </ButtonLink>
              ) : (
                <Button variant="primary" size="sm" onClick={onCtaClick}>
                  {ctaLabel}
                </Button>
              )}
            </div>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? closeMenuLabel : openMenuLabel}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-surface text-navy lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile full-height slide-in drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[var(--color-overlay)]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col justify-between bg-surface p-[var(--space-6)] shadow-[var(--shadow-md)] overflow-y-auto">
            <div>
              <div className="mb-[var(--space-6)] flex items-center justify-between border-b border-border pb-[var(--space-4)]">
                <span className="ds-h5 font-bold text-navy">{brandName}</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label={closeMenuLabel}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-primary-50 text-navy cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              <ul className="space-y-1">
                {items.map((item, idx) => (
                  <li key={`${item.label}-${idx}`}>
                    <a
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-12 items-center rounded-sm px-3 py-2.5 ds-body font-medium text-navy hover:bg-primary-50"
                    >
                      {item.label}
                    </a>
                    {item.children && (
                      <ul className="ml-4 mt-1 space-y-1 border-l border-border pl-3">
                        {item.children.map((child, childIdx) => (
                          <li key={`${child.href}-${child.label}-${childIdx}`}>
                            <a
                              href={child.href}
                              onClick={() => setMobileOpen(false)}
                              className="flex min-h-12 items-center rounded-sm px-2 py-2 ds-small text-text-muted hover:text-primary-500"
                            >
                              {child.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-[var(--space-6)] space-y-3 border-t border-border pt-[var(--space-4)]">
              {authSlot ? (
            authSlot
          ) : user ? (
                <div className="space-y-2 pb-2">
                  <div className="px-2 ds-caption font-semibold text-text-muted">
                    @{user.username}
                  </div>
                  <a
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-12 items-center gap-2 rounded-pill border border-border-strong bg-surface px-4 ds-small font-semibold text-navy"
                  >
                    <User size={16} aria-hidden="true" />
                    <span>{authLabels.myApplications}</span>
                  </a>
                  {user.role === "admin" && (
                    <a
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-12 items-center gap-2 rounded-pill border border-border-strong bg-primary-50 px-4 ds-small font-semibold text-navy"
                    >
                      <ShieldCheck size={16} aria-hidden="true" />
                      <span>{authLabels.adminPanel}</span>
                    </a>
                  )}
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-pill border border-error/30 bg-error-bg px-4 ds-small font-semibold text-error cursor-pointer"
                    >
                      <LogOut size={16} aria-hidden="true" />
                      <span>{authLabels.logout}</span>
                    </button>
                  </form>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pb-1">
                  <a
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-12 items-center justify-center rounded-pill border border-border-strong bg-surface px-3 ds-small font-semibold text-navy"
                  >
                    {authLabels.login}
                  </a>
                  <a
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-12 items-center justify-center rounded-pill bg-primary-500 px-3 ds-small font-semibold text-surface"
                  >
                    {authLabels.signup}
                  </a>
                </div>
              )}

              {ctaLabel &&
                (ctaHref ? (
                  <ButtonLink
                    variant="primary"
                    size="md"
                    href={ctaHref}
                    onClick={() => setMobileOpen(false)}
                    className="w-full justify-between"
                  >
                    {ctaLabel}
                  </ButtonLink>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full justify-between"
                    onClick={() => {
                      setMobileOpen(false);
                      onCtaClick?.();
                    }}
                  >
                    {ctaLabel}
                  </Button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export interface MobileBottomBarProps {
  callLabel: string;
  callHref: string;
  whatsappLabel: string;
  whatsappHref: string;
  directionsLabel: string;
  directionsHref: string;
  className?: string;
}

/**
 * Sticky mobile-only bottom action bar with 3 equal 48px+ tap targets.
 */
export function MobileBottomBar({
  callLabel,
  callHref,
  whatsappLabel,
  whatsappHref,
  directionsLabel,
  directionsHref,
  className,
}: MobileBottomBarProps) {
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-sm px-3 py-2 md:hidden",
        className
      )}
    >
      <div className="grid grid-cols-3 gap-2">
        <a
          href={callHref}
          className="flex min-h-12 items-center justify-center gap-1.5 rounded-pill bg-navy px-2 ds-small font-semibold text-surface"
        >
          <Phone size={16} aria-hidden="true" />
          <span className="truncate">{callLabel}</span>
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-1.5 rounded-pill bg-primary-500 px-2 ds-small font-semibold text-surface"
        >
          <MessageCircle size={16} aria-hidden="true" />
          <span className="truncate">{whatsappLabel}</span>
        </a>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-1.5 rounded-pill border border-border-strong bg-surface px-2 ds-small font-semibold text-navy"
        >
          <MapPin size={16} aria-hidden="true" />
          <span className="truncate">{directionsLabel}</span>
        </a>
      </div>
    </div>
  );
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  className,
}: {
  items: BreadcrumbItem[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 ds-small">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={idx} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight
                  size={14}
                  aria-hidden="true"
                  className="text-text-subtle"
                />
              )}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "font-medium text-navy" : "text-text-muted"}
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className="text-text-muted transition-colors hover:text-primary-500"
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface TabItem {
  id: string;
  label: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  scrollable = false,
  className,
}: {
  items: TabItem[];
  activeId?: string;
  onChange?: (id: string) => void;
  scrollable?: boolean;
  className?: string;
}) {
  const [internal, setInternal] = useState(items[0]?.id ?? "");
  const current = activeId ?? internal;

  return (
    <div
      role="tablist"
      className={cn(
        "rounded-pill bg-surface-alt p-1 border border-border",
        scrollable
          ? "flex items-center gap-1 overflow-x-auto max-w-full"
          : "inline-flex flex-wrap items-center gap-1",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === current;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => {
              setInternal(item.id);
              onChange?.(item.id);
            }}
            className={cn(
              "min-h-10 shrink-0 rounded-pill px-4 py-1.5 ds-small font-medium transition-colors duration-[var(--duration-fast)] cursor-pointer whitespace-nowrap",
              isActive
                ? "bg-navy text-surface"
                : "text-text-muted hover:text-navy"
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function Pagination({
  totalPages = 5,
  currentPage = 1,
  onPageChange,
  className,
}: {
  totalPages?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  className?: string;
}) {
  const [internal, setInternal] = useState(currentPage);
  const page = onPageChange ? currentPage : internal;

  const go = (p: number) => {
    const clamped = Math.max(1, Math.min(totalPages, p));
    setInternal(clamped);
    onPageChange?.(clamped);
  };

  return (
    <nav aria-label="Pagination" className={cn("inline-flex items-center gap-1.5", className)}>
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface text-navy hover:bg-primary-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronLeft size={16} />
      </button>
      {Array.from({ length: totalPages }).map((_, idx) => {
        const p = idx + 1;
        const active = p === page;
        return (
          <button
            key={p}
            type="button"
            onClick={() => go(p)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-pill ds-small font-medium transition-colors cursor-pointer",
              active
                ? "bg-navy text-surface"
                : "border border-border bg-surface text-text hover:bg-primary-50"
            )}
          >
            {p}
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface text-navy hover:bg-primary-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}

export interface FooterLinkGroup {
  id?: string;
  title: string;
  links: Array<{ label: string; href: string }>;
}

export interface FooterProps {
  brandName?: string;
  brandSubtitle?: string;
  description?: string;
  groups?: FooterLinkGroup[];
  contactTitle?: string;
  contactItems?: Array<{ label: string; href?: string }>;
  languageToggleLabel?: string;
  onToggleLocale?: () => void;
  privacyLabel?: string;
  disclaimerLabel?: string;
  disclaimerText?: string;
  copyright?: string;
  className?: string;
}

const DEFAULT_FOOTER_GROUPS: FooterLinkGroup[] = [
  {
    id: "ds-footer-col-1",
    title: "Column Title",
    links: [
      { label: "Footer Link 1", href: "#" },
      { label: "Footer Link 2", href: "#" },
      { label: "Footer Link 3", href: "#" },
    ],
  },
  {
    id: "ds-footer-col-2",
    title: "Column Title",
    links: [
      { label: "Footer Link 4", href: "#" },
      { label: "Footer Link 5", href: "#" },
      { label: "Footer Link 6", href: "#" },
    ],
  },
];

export function Footer({
  brandName = "Akshaya Centre",
  brandSubtitle,
  description = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
  groups = DEFAULT_FOOTER_GROUPS,
  contactTitle,
  contactItems,
  languageToggleLabel,
  onToggleLocale,
  privacyLabel = "Privacy",
  disclaimerLabel = "Terms",
  disclaimerText,
  copyright,
  className,
}: FooterProps) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  return (
    <footer
      className={cn(
        "rounded-lg bg-primary-50 p-[var(--space-6)] sm:p-[var(--space-12)]",
        className
      )}
    >
      <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-4 md:gap-[var(--space-8)]">
        <div className="space-y-[var(--space-4)]">
          <div className="flex items-center gap-2.5 text-navy">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary-500 text-surface">
              <Building2 size={18} aria-hidden="true" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="ds-h5 font-bold">{brandName}</span>
              {brandSubtitle && (
                <span className="ds-caption text-text-muted">{brandSubtitle}</span>
              )}
            </div>
          </div>
          <p className="ds-small text-text-muted max-w-sm">{description}</p>
          {languageToggleLabel && onToggleLocale && (
            <button
              type="button"
              onClick={onToggleLocale}
              className="inline-flex min-h-10 items-center rounded-pill border border-border-strong bg-surface px-4 ds-small font-semibold text-navy hover:bg-primary-100 cursor-pointer"
            >
              {languageToggleLabel}
            </button>
          )}
        </div>

        {groups.map((group, groupIdx) => {
          const groupKey = group.id ?? `${group.title}-${groupIdx}`;
          const isOpen = openGroup === groupKey;
          return (
            <div key={groupKey} className="border-t border-border pt-3 md:border-t-0 md:pt-0">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenGroup(isOpen ? null : groupKey)}
                className="flex w-full min-h-12 items-center justify-between md:hidden cursor-pointer text-left"
              >
                <span className="ds-small font-semibold text-navy">{group.title}</span>
                <ChevronDown
                  size={16}
                  className={cn("text-navy transition-transform", isOpen && "rotate-180")}
                />
              </button>
              <h3 className="hidden md:block ds-small font-semibold text-navy mb-[var(--space-3)]">
                {group.title}
              </h3>
              <ul className={cn("space-y-1 ds-small text-text-muted", !isOpen && "hidden md:block")}>
                {group.links.map((link, linkIdx) => (
                  <li key={`${link.href}-${link.label}-${linkIdx}`}>
                    <a
                      href={link.href}
                      className="inline-flex min-h-10 items-center hover:text-primary-500"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}

        {contactTitle && contactItems && (
          <div className="border-t border-border pt-3 md:border-t-0 md:pt-0">
            <h3 className="ds-small font-semibold text-navy mb-[var(--space-3)]">
              {contactTitle}
            </h3>
            <ul className="space-y-2 ds-small text-text-muted">
              {contactItems.map((item, i) => (
                <li key={i}>
                  {item.href ? (
                    <a href={item.href} className="inline-flex min-h-10 items-center hover:text-primary-500">
                      {item.label}
                    </a>
                  ) : (
                    <span>{item.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {disclaimerText && (
        <p className="mt-[var(--space-6)] rounded-sm bg-surface/80 px-4 py-3 ds-caption text-text-muted border border-border">
          {disclaimerText}
        </p>
      )}

      <div className="mt-[var(--space-6)] flex flex-col gap-3 border-t border-border pt-[var(--space-6)] sm:flex-row sm:items-center sm:justify-between ds-caption text-text-muted">
        <span>{copyright ?? `© 2026 ${brandName}. Placeholder copyright notice.`}</span>
        <div className="flex items-center gap-4">
          <Link href="/#contact" className="hover:text-primary-500">{privacyLabel}</Link>
          <Link href="/#contact" className="hover:text-primary-500">{disclaimerLabel}</Link>
        </div>
      </div>
    </footer>
  );
}
