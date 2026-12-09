import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import { getAdminUserDetail } from "@/lib/data-service";
import { AdminShell } from "@/components/ui/AdminShell";
import { EmptyState } from "@/components/ui/Feedback";
import { AdminUserDetailClient } from "@/components/admin/AdminUserDetailClient";

async function AdminUserDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const [{ id }, currentAdmin] = await Promise.all([
    params,
    getCurrentUserWithProfile(),
  ]);

  const detail = await getAdminUserDetail(id);

  if (!detail || !currentAdmin) {
    return (
      <AdminShell title="User Not Found">
        <div className="max-w-lg space-y-4">
          <EmptyState
            title="User not found"
            description="This user account may have been deleted or does not exist."
          />
          <Link
            href="/admin/users"
            className="inline-flex min-h-10 items-center gap-1.5 ds-small font-medium text-primary-600 hover:underline"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Users</span>
          </Link>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminUserDetailClient
      user={detail.user}
      applications={detail.applications}
      documents={detail.documents}
      currentAdminId={currentAdmin.id}
    />
  );
}

export default function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <AdminUserDetailLoader params={params} />
    </Suspense>
  );
}
