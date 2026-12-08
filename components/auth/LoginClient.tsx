"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CENTRE_CONFIG } from "@/config/centre";
import { Locale, TRANSLATIONS } from "@/config/translations";
import type { CenterSettings } from "@/types/models";
import { loginAction, type AuthActionState } from "@/app/actions/auth";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import { PasswordInput, PhoneInput } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Feedback";

export function LoginClient({
  nextPath,
  settings,
}: {
  nextPath?: string;
  settings?: CenterSettings;
}) {
  const activeSettings = settings ?? CENTRE_CONFIG;
  const [locale, setLocale] = useState<Locale>("en");
  const t = TRANSLATIONS[locale];
  const isMl = locale === "ml";
  const [state, formAction, isPending] = useActionState<AuthActionState, FormData>(
    loginAction,
    {}
  );

  return (
    <div
      lang={isMl ? "ml" : "en"}
      className={cn(
        "min-h-screen bg-surface flex items-center justify-center px-[var(--space-6)] py-[var(--space-12)]",
        isMl && "font-malayalam"
      )}
    >
      <main className="w-full max-w-sm space-y-[var(--space-6)]">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={nextPath || "/"}
            className="inline-flex min-h-10 items-center gap-1.5 ds-small font-medium text-text-muted hover:text-navy transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{isMl ? "തിരികെ" : "Back"}</span>
          </Link>
          <button
            type="button"
            onClick={() => setLocale((p) => (p === "en" ? "ml" : "en"))}
            aria-label="Toggle language"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-pill border border-border bg-surface px-3 ds-caption font-semibold text-navy hover:bg-primary-50 cursor-pointer"
          >
            {t.nav.languageToggle}
          </button>
        </div>

        <Heading as="h1" variant="h2">
          {t.auth.loginTitle}
        </Heading>

        {state.formError && (
          <Alert variant="error" title={state.formError} />
        )}

        <form action={formAction} className="space-y-[var(--space-4)]" noValidate>
          {nextPath && <input type="hidden" name="next" value={nextPath} />}

          <PhoneInput
            name="phone"
            label={t.auth.phoneLabel}
            placeholder="98765 43210"
            inputMode="numeric"
            autoComplete="tel"
            required
            errorMessage={state.fieldErrors?.phone}
          />

          <PasswordInput
            name="password"
            label={t.auth.passwordLabel}
            placeholder="Enter password"
            autoComplete="current-password"
            required
            errorMessage={state.fieldErrors?.password}
          />

          <Text variant="small" muted>
            {isMl
              ? `പാസ്‌വേഡ് മറന്നോ? കേന്ദ്രത്തിൽ സന്ദർശിക്കുകയോ ${activeSettings.phone} എന്ന നമ്പറിൽ വിളിക്കുകയോ ചെയ്യുക.`
              : `Forgot your password? Visit the centre or call ${activeSettings.phone} for help.`}
          </Text>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={isPending}
            disabled={isPending}
            className="w-full justify-between"
          >
            {t.auth.login}
          </Button>
        </form>

        <div className="border-t border-border pt-[var(--space-4)] ds-small text-text-muted flex items-center justify-between gap-2">
          <span>{t.auth.noAccount}</span>
          <Link
            href={nextPath ? `/signup?next=${encodeURIComponent(nextPath)}` : "/signup"}
            className="font-semibold text-primary-500 hover:text-primary-600 min-h-10 inline-flex items-center"
          >
            {t.auth.signup}
          </Link>
        </div>
      </main>
    </div>
  );
}
