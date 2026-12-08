import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AdminCharts } from "@/components/admin/admin-charts";
import { SystemControls } from "@/components/admin/system-controls";
import { UsersTable } from "@/components/admin/users-table";
import type { AdminOverviewMetrics } from "@/lib/admin-metrics";
import {
  splitBidiRuns,
  type Dictionary,
  type Direction,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

function renderBidi(text: string) {
  return splitBidiRuns(text).map((part, idx) =>
    part.isLtr ? (
      <bdi key={idx} dir="ltr" className="inline-block">
        {part.value}
      </bdi>
    ) : (
      part.value
    )
  );
}

interface AdminShellProps {
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
  currentUserId: string;
  currentUserName: string;
  overview: AdminOverviewMetrics;
}

export function AdminShell({
  locale,
  dir,
  dict,
  currentUserId,
  currentUserName,
  overview,
}: AdminShellProps) {
  const adminCopy = dict.admin;
  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = new Intl.NumberFormat(intlLocale);
  const compactFormatter = new Intl.NumberFormat(intlLocale, {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  return (
    <main
      dir={dir}
      className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-2 text-start">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-400">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                {adminCopy.adminBadge}
              </span>
              <bdi dir="auto" className="text-zinc-300">
                {currentUserName}
              </bdi>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              {adminCopy.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
              {adminCopy.subtitle}
            </p>
          </div>

          <nav
            aria-label={adminCopy.navAriaLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href={`/${locale}/admin`}
              aria-current="page"
              className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-white/15 bg-zinc-100 px-4 text-sm font-medium text-zinc-950"
            >
              {adminCopy.navOverview}
            </Link>
            <Link
              href={`/${locale}/dashboard`}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-white/10 bg-[#121215] px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-zinc-50"
            >
              {adminCopy.navWorkspace}
            </Link>
          </nav>
        </header>

        <section
          aria-label={adminCopy.kpis.mrrTitle}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <article className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
            <h2 className="text-xs font-medium text-zinc-400">
              {adminCopy.kpis.mrrTitle}
            </h2>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">
              <bdi dir="ltr" className="inline-block tabular-nums">
                ${numberFormatter.format(overview.summary.mrrUsd)}
              </bdi>
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-zinc-400">
              <span className="whitespace-nowrap">
                {adminCopy.kpis.mrrSub}{" "}
                <bdi
                  dir="ltr"
                  className="inline-block font-medium text-emerald-300 tabular-nums"
                >
                  ${numberFormatter.format(overview.summary.confirmedCryptoUsd)}
                </bdi>
              </span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">
                {adminCopy.kpis.pendingCrypto}{" "}
                <bdi dir="ltr" className="inline-block text-amber-300 tabular-nums">
                  ${numberFormatter.format(overview.summary.pendingCryptoUsd)}
                </bdi>
              </span>
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
            <h2 className="text-xs font-medium text-zinc-400">
              {adminCopy.kpis.volumeTitle}
            </h2>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
              {compactFormatter.format(overview.summary.loggedTokens14d)}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              <span className="font-medium text-zinc-200 tabular-nums">
                {numberFormatter.format(overview.summary.loggedRequests14d)}
              </span>{" "}
              {adminCopy.kpis.requestsUnit}
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
            <h2 className="text-xs font-medium text-zinc-400">
              {adminCopy.kpis.slaTitle}
            </h2>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
              {numberFormatter.format(overview.summary.uptimePct)}
              {locale === "fa" ? "٪" : "%"}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              {adminCopy.kpis.avgLatencyLabel}{" "}
              <span className="font-medium text-zinc-200 tabular-nums">
                {numberFormatter.format(overview.summary.avgLatencyMs)}{" "}
                {adminCopy.kpis.msUnit}
              </span>
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
            <h2 className="text-xs font-medium text-zinc-400">
              {renderBidi(adminCopy.kpis.workspacesTitle)}
            </h2>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
              {numberFormatter.format(overview.summary.totalUsers)}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              {renderBidi(adminCopy.kpis.activeKeysLabel)}{" "}
              <span className="font-medium text-zinc-200 tabular-nums">
                {numberFormatter.format(overview.summary.activeApiKeys)}
              </span>
            </p>
          </article>
        </section>

        <AdminCharts
          locale={locale}
          copy={adminCopy.charts}
          overview={overview}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <SystemControls
              locale={locale}
              copy={adminCopy.controls}
              flags={overview.flags}
            />
          </div>

          <section
            aria-label={adminCopy.invoices.title}
            className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 lg:col-span-6"
          >
            <div className="mb-4 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {adminCopy.invoices.title}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {renderBidi(adminCopy.invoices.subtitle)}
              </p>
            </div>

            {overview.recentInvoices.length === 0 ? (
              <p className="text-sm text-zinc-400">
                {adminCopy.invoices.empty}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {overview.recentInvoices.map((invoice) => {
                  const statusLabel =
                    invoice.status === "CONFIRMED"
                      ? adminCopy.invoices.confirmed
                      : invoice.status === "PENDING"
                        ? adminCopy.invoices.pending
                        : adminCopy.invoices.expired;

                  return (
                    <li
                      key={invoice.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5 text-start">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="inline-block font-mono font-medium text-zinc-100 tabular-nums"
                          >
                            {invoice.invoiceCode}
                          </span>
                          <span
                            dir="ltr"
                            className="inline-block rounded border border-white/10 bg-[#121215] px-1.5 py-0.5 font-mono text-[11px] text-zinc-300"
                          >
                            {invoice.asset} · {invoice.network}
                          </span>
                        </div>
                        <p
                          dir="ltr"
                          className="inline-block font-mono text-zinc-400 tabular-nums"
                        >
                          {invoice.userEmail}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <span
                          dir="ltr"
                          className="inline-block font-mono font-semibold text-zinc-100 tabular-nums"
                        >
                          ${numberFormatter.format(invoice.amountUsd)}
                        </span>
                        <span
                          className={cn(
                            "rounded-md border px-2 py-0.5 font-medium",
                            invoice.status === "CONFIRMED"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              : invoice.status === "PENDING"
                                ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                : "border-white/10 bg-zinc-900 text-zinc-400"
                          )}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="min-w-0 lg:col-span-12">
            <UsersTable
              locale={locale}
              currentUserId={currentUserId}
              copy={adminCopy.usersTable}
              users={overview.users}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
