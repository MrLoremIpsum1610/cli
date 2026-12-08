import Link from "next/link";
import type { ReactNode } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const AUTH_LABEL_CLASS =
  "block text-start text-sm font-medium text-zinc-200";

export const AUTH_INPUT_CLASS =
  "w-full min-h-11 rounded-lg border border-white/10 bg-[#09090b] ps-3.5 pe-3.5 py-2.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-zinc-100 focus:border-white/30 aria-[invalid=true]:border-red-500/70 sm:text-sm";

export const AUTH_ERROR_CLASS =
  "text-start text-xs font-medium text-red-400";

export const AUTH_SUBMIT_BUTTON_CLASS =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-zinc-100 ps-4 pe-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-75";

export interface AuthApiErrorPayload {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

const VALIDATOR_ERROR_MAP: Record<
  string,
  keyof Dictionary["auth"]["errors"]
> = {
  "Email is too long": "emailTooLong",
  "Valid email is required": "emailInvalid",
  "Name must be at least 2 characters": "nameTooShort",
  "Name must be at most 80 characters": "nameTooLong",
  "Password must be at least 8 characters": "passwordTooShort",
  "Password must be at most 128 characters": "passwordTooLong",
  "Password is required": "passwordRequired",
  "Invalid credentials": "invalidCredentials",
  "An account with this email already exists": "emailExists",
  "Validation failed": "validationFailed",
  "Invalid JSON payload": "validationFailed",
};

/** Translate server/Zod auth validation messages into the active locale dictionary. */
export function mapAuthErrorMessage(
  message: string | undefined,
  errors: Dictionary["auth"]["errors"]
): string | undefined {
  if (!message) return undefined;
  const key = VALIDATOR_ERROR_MAP[message];
  return key ? errors[key] : errors.genericError;
}

/** Resolve a localized top-level error message from an auth API response. */
export function resolveAuthResponseError(
  status: number,
  payload: AuthApiErrorPayload | null,
  errors: Dictionary["auth"]["errors"]
): string {
  if (status === 401) return errors.invalidCredentials;
  if (status === 409) return errors.emailExists;
  if (status === 400) {
    return (
      mapAuthErrorMessage(payload?.error, errors) ?? errors.validationFailed
    );
  }
  return mapAuthErrorMessage(payload?.error, errors) ?? errors.genericError;
}

interface AuthShellProps {
  locale: Locale;
  heading: string;
  subtitle: string;
  brandLabel: string;
  switchPrompt: string;
  switchCta: string;
  switchHref: string;
  headingId: string;
  children: ReactNode;
}

export function AuthShell({
  locale,
  heading,
  subtitle,
  brandLabel,
  switchPrompt,
  switchCta,
  switchHref,
  headingId,
  children,
}: AuthShellProps) {
  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-md flex-col justify-center ps-4 pe-4 py-10 sm:ps-6 sm:pe-6 sm:py-16">
        <section
          aria-labelledby={headingId}
          className="w-full rounded-2xl border border-white/10 bg-[#121215] p-6 sm:p-8"
        >
          <header className="text-start">
            <p className="text-xs font-medium text-zinc-400">{brandLabel}</p>
            <h1
              id={headingId}
              className={cn(
                "mt-2 text-2xl font-semibold text-balance text-zinc-50",
                locale === "fa" ? "leading-snug" : "tracking-tight"
              )}
            >
              {heading}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-pretty text-zinc-400">
              {subtitle}
            </p>
          </header>

          <div className="mt-6">{children}</div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 border-t border-white/10 pt-5 text-center text-sm text-zinc-400">
            <span>{switchPrompt}</span>
            <Link
              href={switchHref}
              className="inline-flex min-h-11 items-center rounded-md ps-1.5 pe-1.5 font-medium text-zinc-100 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              {switchCta}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
