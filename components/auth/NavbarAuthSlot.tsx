import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import type { NavbarAuthLabels } from "@/components/ui/Navigation";
import { NavbarUserDropdown } from "./NavbarUserDropdown";

const DEFAULT_LABELS: NavbarAuthLabels = {
  login: "Log in",
  signup: "Create account",
  myApplications: "My Applications",
  adminPanel: "Admin panel",
  logout: "Log out",
};

async function NavbarAuthInner() {
  await connection();
  const user = await getCurrentUserWithProfile();
  if (!user) {
    return (
      <a
        href="/login"
        className="hidden lg:inline-flex min-h-10 items-center rounded-pill px-3 py-2 ds-small font-semibold text-navy hover:bg-surface/60 whitespace-nowrap"
      >
        {DEFAULT_LABELS.login}
      </a>
    );
  }
  return (
    <NavbarUserDropdown
      user={{ username: user.username, role: user.role }}
      authLabels={DEFAULT_LABELS}
    />
  );
}

/**
 * Isolated per-user Navbar auth slot wrapped in Suspense so public pages stay prerendered.
 */
export function NavbarAuthSlot() {
  return (
    <Suspense
      fallback={
        <span
          aria-hidden="true"
          className="hidden lg:inline-flex min-h-10 w-16 rounded-pill"
        />
      }
    >
      <NavbarAuthInner />
    </Suspense>
  );
}
