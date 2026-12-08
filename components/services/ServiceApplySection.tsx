import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import type { Service } from "@/types/models";
import { ServiceApplyForm } from "./ServiceApplyForm";

async function ServiceApplyInner({
  slug,
  service,
}: {
  slug: string;
  service: Service;
}) {
  await connection();
  const user = await getCurrentUserWithProfile();
  return <ServiceApplyForm slug={slug} service={service} initialUser={user} />;
}

export function ServiceApplySection({
  slug,
  service,
}: {
  slug: string;
  service: Service;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-32 rounded-lg bg-primary-50 animate-pulse" />
      }
    >
      <ServiceApplyInner slug={slug} service={service} />
    </Suspense>
  );
}
