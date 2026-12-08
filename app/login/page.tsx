import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCurrentUserWithProfile, sanitizeNextPath } from "@/lib/auth/session.server";
import { LoginClient } from "@/components/auth/LoginClient";

export const metadata: Metadata = {
  title: `Log in | ${CENTRE_CONFIG.centreName}`,
};

async function LoginGate({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  await connection();
  const user = await getCurrentUserWithProfile();
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/account");
  }
  const sp = await searchParams;
  const safeNext = sp.next ? sanitizeNextPath(sp.next, "") : undefined;
  return <LoginClient nextPath={safeNext || undefined} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <LoginGate searchParams={searchParams} />
    </Suspense>
  );
}
