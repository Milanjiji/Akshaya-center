"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Locale, TRANSLATIONS } from "@/config/translations";
import { signupAction, type AuthActionState } from "@/app/actions/auth";
import { validateSignup } from "@/lib/auth/validation";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Typography";
import { Input, PasswordInput, PhoneInput } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Feedback";

export function SignupClient({ nextPath }: { nextPath?: string }) {
  const [locale, setLocale] = useState<Locale>("en");
  const t = TRANSLATIONS[locale];
  const isMl = locale === "ml";

  const [state, formAction, isPending] = useActionState<AuthActionState, FormData>(
    signupAction,
    {}
  );

  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const mergedErrors = { ...state.fieldErrors, ...clientErrors };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const fd = new FormData(e.currentTarget);
    const res = validateSignup({
      username: String(fd.get("username") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      password: String(fd.get("password") ?? ""),
      confirmPassword: String(fd.get("confirmPassword") ?? ""),
      fullName: String(fd.get("fullName") ?? ""),
    });
    if (!res.ok) {
      e.preventDefault();
      setClientErrors(res.fieldErrors);
      return;
    }
    setClientErrors({});
  };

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
          {t.auth.signupTitle}
        </Heading>

        {state.formError && (
          <Alert variant="error" title={state.formError} />
        )}

        <form
          action={formAction}
          onSubmit={handleSubmit}
          className="space-y-[var(--space-4)]"
          noValidate
        >
          {nextPath && <input type="hidden" name="next" value={nextPath} />}

          <Input
            name="username"
            label={t.auth.usernameLabel}
            placeholder="e.g. rajan_nair"
            autoComplete="username"
            required
            helperText={t.auth.usernameRule}
            errorMessage={mergedErrors.username}
            onChange={() =>
              setClientErrors((p) => ({ ...p, username: "" }))
            }
          />

          <PhoneInput
            name="phone"
            label={t.auth.phoneLabel}
            placeholder="98765 43210"
            inputMode="numeric"
            autoComplete="tel"
            required
            errorMessage={mergedErrors.phone}
            onChange={() => setClientErrors((p) => ({ ...p, phone: "" }))}
          />

          <Input
            name="fullName"
            label={t.auth.fullNameLabel}
            placeholder="Your full name"
            autoComplete="name"
          />

          <PasswordInput
            name="password"
            label={t.auth.passwordLabel}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            required
            errorMessage={mergedErrors.password}
            onChange={() =>
              setClientErrors((p) => ({ ...p, password: "" }))
            }
          />

          <PasswordInput
            name="confirmPassword"
            label={t.auth.confirmPasswordLabel}
            placeholder="Re-enter password"
            autoComplete="new-password"
            required
            errorMessage={mergedErrors.confirmPassword}
            onChange={() =>
              setClientErrors((p) => ({ ...p, confirmPassword: "" }))
            }
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={isPending}
            disabled={isPending}
            className="w-full justify-between"
          >
            {t.auth.signup}
          </Button>
        </form>

        <div className="border-t border-border pt-[var(--space-4)] ds-small text-text-muted flex items-center justify-between gap-2">
          <span>{t.auth.haveAccount}</span>
          <Link
            href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
            className="font-semibold text-primary-500 hover:text-primary-600 min-h-10 inline-flex items-center"
          >
            {t.auth.login}
          </Link>
        </div>
      </main>
    </div>
  );
}
