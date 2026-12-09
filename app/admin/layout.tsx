import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ShieldAlert } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { getAdminUsageOverview } from "@/lib/data-service";
import { logoutAction } from "@/app/actions/auth";
import { AdminUsageProvider } from "@/components/admin/AdminUsageContext";
import { Heading, Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const profile = await getCurrentUserWithProfile();

  if (!profile) {
    redirect("/login?next=/admin");
  }

  if (profile.role !== "admin") {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-[var(--space-6)]">
        <div className="max-w-md w-full text-center space-y-[var(--space-4)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-pill bg-error-bg text-error">
            <ShieldAlert size={28} aria-hidden="true" />
          </div>
          <Heading as="h1" variant="h3">
            You don&apos;t have access
          </Heading>
          <Text variant="body" muted>
            This area is restricted to Akshaya Centre administrators.
          </Text>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/account"
              className="inline-flex min-h-12 items-center rounded-pill bg-navy px-5 ds-small font-semibold text-surface"
            >
              Go to My Account
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="md">
                Log out
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const usage = await getAdminUsageOverview();

  return (
    <AdminUsageProvider maxUsagePercent={usage.maxUsagePercent}>
      {children}
    </AdminUsageProvider>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
