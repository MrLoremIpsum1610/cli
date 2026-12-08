import Link from "next/link";
import type { ReactNode } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import type { Dictionary, Direction, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
  user: {
    name: string;
    email: string;
    role: string;
    plan: string;
    usagePct: number;
  };
  activeTab?: "overview" | "billing";
  children: ReactNode;
}

export function DashboardShell({
  locale,
  dir,
  dict,
  user,
  activeTab = "overview",
  children,
}: DashboardShellProps) {
  const shellCopy = dict.dashboard.shell;
  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = new Intl.NumberFormat(intlLocale);
  const planLabel =
    shellCopy.plans[user.plan as keyof typeof shellCopy.plans] ?? user.plan;
  const percentSymbol = locale === "fa" ? "٪" : "%";

  return (
    <main
      dir={dir}
      className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-2.5 text-start">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-sky-300">
                <Activity className="size-3.5 shrink-0" aria-hidden="true" />
                {shellCopy.workspaceBadge}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#121215] px-2.5 py-1 text-zinc-200">
                <span>{shellCopy.planPrefix}:</span>
                <bdi dir="ltr" className="font-mono font-semibold text-zinc-100">
                  {planLabel}
                </bdi>
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#121215] px-2.5 py-1 text-zinc-300 tabular-nums">
                <span>{shellCopy.quotaSummaryPrefix}</span>
                <span className="font-semibold text-zinc-100">
                  {numberFormatter.format(user.usagePct)}
                  {percentSymbol}
                </span>
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              {shellCopy.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
              {shellCopy.subtitle}
            </p>
            <p className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <bdi dir="auto" className="font-medium text-zinc-200">
                {user.name}
              </bdi>
              <span aria-hidden="true">·</span>
              <bdi dir="ltr" className="font-mono text-zinc-300">
                {user.email}
              </bdi>
            </p>
          </div>

          <nav
            aria-label={shellCopy.navAriaLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href={`/${locale}/dashboard`}
              aria-current={activeTab === "overview" ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                activeTab === "overview"
                  ? "border-white/15 bg-zinc-100 text-zinc-950"
                  : "border-white/10 bg-[#121215] text-zinc-200 hover:border-white/25 hover:text-zinc-50"
              )}
            >
              {shellCopy.tabOverview}
            </Link>
            <Link
              href={`/${locale}/dashboard/billing`}
              aria-current={activeTab === "billing" ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                activeTab === "billing"
                  ? "border-white/15 bg-zinc-100 text-zinc-950"
                  : "border-white/10 bg-[#121215] text-zinc-200 hover:border-white/25 hover:text-zinc-50"
              )}
            >
              {shellCopy.tabBilling}
            </Link>
            {user.role === "ADMIN" ? (
              <Link
                href={`/${locale}/admin`}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-sm font-medium text-emerald-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                {shellCopy.tabAdmin}
              </Link>
            ) : null}
          </nav>
        </header>

        {children}
      </div>
    </main>
  );
}
