"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, ShieldCheck, User } from "lucide-react";
import { cn } from "@/lib/cn";
import { logoutAction } from "@/app/actions/auth";
import type { NavbarAuthLabels, NavbarUser } from "@/components/ui/Navigation";

export function NavbarUserDropdown({
  user,
  authLabels,
}: {
  user: NavbarUser;
  authLabels: NavbarAuthLabels;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  return (
    <div ref={ref} className="relative hidden lg:block">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-primary-200 bg-surface px-3.5 py-1.5 ds-small font-semibold text-navy hover:bg-primary-50 cursor-pointer"
      >
        <User size={15} className="text-primary-500" aria-hidden="true" />
        <span className="max-w-[110px] truncate">{user.username}</span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={cn(
            "transition-transform duration-[var(--duration-fast)]",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 min-w-48 rounded-md border border-border bg-surface p-1.5 shadow-[var(--shadow-md)]"
        >
          <a
            href="/account"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-sm px-3 py-2.5 ds-small text-text hover:bg-primary-50 hover:text-primary-600"
          >
            <User size={15} aria-hidden="true" />
            <span>{authLabels.myApplications}</span>
          </a>
          {user.role === "admin" && (
            <a
              href="/admin"
              role="menuitem"
              onClick={() => setOpen(false)}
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
  );
}
