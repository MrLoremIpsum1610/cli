"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import {
  defaultLocale,
  getDictionary,
  isValidLocale,
  locales,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LocaleSwitcherProps {
  currentLocale?: Locale;
  ariaLabel?: string;
  labels?: Record<Locale, string>;
  className?: string;
}

function buildLocalizedPath(pathname: string, targetLocale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return `/${targetLocale}`;
  }

  if (isValidLocale(segments[0])) {
    const rest = segments.slice(1).join("/");
    return rest ? `/${targetLocale}/${rest}` : `/${targetLocale}`;
  }

  return `/${targetLocale}/${segments.join("/")}`;
}

export function LocaleSwitcher({
  currentLocale,
  ariaLabel,
  labels,
  className,
}: LocaleSwitcherProps) {
  const pathname = usePathname() || `/${defaultLocale}`;
  const firstSegment = pathname.split("/").filter(Boolean)[0] ?? "";
  const activeLocale: Locale =
    currentLocale ?? (isValidLocale(firstSegment) ? firstSegment : defaultLocale);

  const fallbackSwitcher = getDictionary(activeLocale).switcher;
  const resolvedAriaLabel = ariaLabel ?? fallbackSwitcher.label;
  const resolvedLabels: Record<Locale, string> = labels ?? {
    fa: fallbackSwitcher.fa,
    en: fallbackSwitcher.en,
  };

  return (
    <nav
      aria-label={resolvedAriaLabel}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border-control bg-surface p-1",
        className
      )}
    >
      <Languages
        className="ms-2 me-1 size-4 shrink-0 text-muted"
        aria-hidden="true"
      />
      {locales.map((targetLocale) => {
        const isActive = activeLocale === targetLocale;
        return (
          <Link
            key={targetLocale}
            href={buildLocalizedPath(pathname, targetLocale)}
            hrefLang={targetLocale}
            lang={targetLocale}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-9 items-center justify-center rounded-full ps-3 pe-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-zinc-100 text-zinc-950"
                : "text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50"
            )}
          >
            {resolvedLabels[targetLocale]}
          </Link>
        );
      })}
    </nav>
  );
}
