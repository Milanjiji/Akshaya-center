import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CENTRE_CONFIG } from "@/config/centre";
import { getCurrentUserWithProfile, sanitizeNextPath } from "@/lib/auth/session.server";
import { SignupClient } from "@/components/auth/SignupClient";

export const metadata: Metadata = {
  title: `Create Account | ${CENTRE_CONFIG.centreName}`,
};

async function SignupGate({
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
  return <SignupClient nextPath={safeNext || undefined} />;
}

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <SignupGate searchParams={searchParams} />
    </Suspense>
  );
}
