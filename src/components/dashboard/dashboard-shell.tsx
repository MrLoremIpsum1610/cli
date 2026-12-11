"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useDashboardWorkspace } from "@/components/dashboard/dashboard-workspace-context";
import type { Dictionary, Direction, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
  children: ReactNode;
}

export function DashboardShell({
  locale,
  dir,
  dict,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const { overview } = useDashboardWorkspace();
  const user = overview.user;
  const shellCopy = dict.dashboard.shell;

  const billingBase = `/${locale}/dashboard/billing`;
  const routeTab: "overview" | "billing" =
    pathname === billingBase || pathname.startsWith(`${billingBase}/`)
      ? "billing"
      : "overview";

  const [pendingTab, setPendingTab] = useState<"overview" | "billing" | null>(
    null
  );

  useEffect(() => {
    setPendingTab(null);
  }, [pathname]);

  const activeTab = pendingTab ?? routeTab;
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
          <div className="min-w-0 space-y-2 text-start">
            <h1
              className={cn(
                "text-2xl font-semibold text-zinc-50 sm:text-3xl",
                locale === "en" && "tracking-tight"
              )}
            >
              {shellCopy.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
              {shellCopy.subtitle}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-zinc-400">
              <bdi dir="auto" className="font-medium text-zinc-200">
                {user.name}
              </bdi>
              <span aria-hidden="true">·</span>
              <bdi dir="ltr" className="font-mono text-zinc-300">
                {user.email}
              </bdi>
              <span aria-hidden="true">·</span>
              <span>
                {shellCopy.planPrefix}:{" "}
                <bdi dir="ltr" className="font-mono font-medium text-zinc-200">
                  {planLabel}
                </bdi>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {shellCopy.quotaSummaryPrefix}{" "}
                <span className="font-medium text-zinc-200">
                  {numberFormatter.format(user.usagePct)}
                  {percentSymbol}
                </span>
              </span>
            </p>
          </div>

          <nav
            aria-label={shellCopy.navAriaLabel}
            className="flex flex-wrap items-center gap-2.5"
          >
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#121215] p-1">
              <Link
                href={`/${locale}/dashboard`}
                prefetch={true}
                onClick={() => {
                  if (routeTab !== "overview") {
                    setPendingTab("overview");
                  }
                }}
                aria-current={activeTab === "overview" ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                  activeTab === "overview"
                    ? "border-white/15 bg-white/12 text-zinc-50 shadow-[inset_0_-2px_0_0_rgba(56,189,248,0.85)]"
                    : "border-transparent text-zinc-300 hover:bg-white/[0.04] hover:text-zinc-100"
                )}
              >
                {shellCopy.tabOverview}
              </Link>
              <Link
                href={`/${locale}/dashboard/billing`}
                prefetch={true}
                onClick={() => {
                  if (routeTab !== "billing") {
                    setPendingTab("billing");
                  }
                }}
                aria-current={activeTab === "billing" ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                  activeTab === "billing"
                    ? "border-white/15 bg-white/12 text-zinc-50 shadow-[inset_0_-2px_0_0_rgba(56,189,248,0.85)]"
                    : "border-transparent text-zinc-300 hover:bg-white/[0.04] hover:text-zinc-100"
                )}
              >
                {shellCopy.tabBilling}
              </Link>
            </div>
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
