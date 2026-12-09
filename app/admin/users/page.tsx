import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminUsers } from "@/lib/data-service";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

async function AdminUsersLoader({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; q?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const activeRole =
    sp.role === "admin" || sp.role === "customer" ? sp.role : "all";
  const query = sp.q ?? "";

  const { users, counts } = await getAdminUsers({
    role: activeRole,
    query,
  });

  return (
    <AdminUsersClient
      users={users}
      counts={counts}
      activeRole={activeRole}
      initialQuery={query}
    />
  );
}

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; q?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <AdminUsersLoader searchParams={searchParams} />
    </Suspense>
  );
}
