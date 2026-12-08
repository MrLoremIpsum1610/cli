"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { Coins, Gauge, KeyRound, Zap } from "lucide-react";
import { LineChart } from "@/components/charts/line-chart";
import { Sparkline } from "@/components/charts/sparkline";
import { QuixProgress } from "@/components/vendor/quix";
import { QuixChart } from "@/components/vendor/quix-charts";
import type { UserDashboardOverview } from "@/lib/crypto-billing";
import { LocaleProvider } from "@/lib/beui-i18n";
import {
  splitBidiRuns,
  type Dictionary,
  type Direction,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ENDPOINT_PALETTE = ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"];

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

function formatUtcShortDate(locale: Locale, isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getLatestSample(values: readonly (number | null)[]): number | null {
  for (let i = values.length - 1; i >= 0; i -= 1) {
    const val = values[i];
    if (typeof val === "number" && Number.isFinite(val)) return val;
  }
  return null;
}

interface UsageOverviewProps {
  locale: Locale;
  dir: Direction;
  copy: Dictionary["dashboard"]["usage"];
  overview: UserDashboardOverview;
}

type ConsumptionMetric = "tokens" | "requests";

export function UsageOverview({
  locale,
  dir,
  copy,
  overview,
}: UsageOverviewProps) {
  const [metric, setMetric] = useState<ConsumptionMetric>("tokens");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const metricHeadingId = useId();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(intlLocale),
    [intlLocale]
  );
  const compactFormatter = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    [intlLocale]
  );

  const dailyCategories = useMemo(
    () =>
      overview.dailySeries.map((point) =>
        formatUtcShortDate(locale, point.date)
      ),
    [overview.dailySeries, locale]
  );

  const lineSeries = useMemo(
    () =>
      metric === "tokens"
        ? [
            {
              id: "tokens",
              name: copy.tokensSeriesName,
              color: "#38BDF8",
              values: overview.dailySeries.map((point) => point.tokens),
            },
          ]
        : [
            {
              id: "requests",
              name: copy.requestsSeriesName,
              color: "#8B5CF6",
              values: overview.dailySeries.map((point) => point.requests),
            },
          ],
    [
      metric,
      overview.dailySeries,
      copy.tokensSeriesName,
      copy.requestsSeriesName,
    ]
  );

  const endpointChartData = useMemo(() => {
    if (overview.endpointDistribution.length === 0) return null;
    const slices = overview.endpointDistribution.map((item, idx) => ({
      label: `\u200E${item.endpoint}`,
      value: item.tokens,
      color: ENDPOINT_PALETTE[idx % ENDPOINT_PALETTE.length],
    }));

    return {
      title: copy.endpointsTitle,
      subtitle: copy.endpointsChartSubtitle,
      total: compactFormatter.format(overview.summary.loggedTokens14d),
      totalLabel: copy.endpointsTotalLabel,
      suffix: ` ${copy.endpointsCountSuffix}`,
      slices,
    };
  }, [
    overview.endpointDistribution,
    overview.summary.loggedTokens14d,
    copy.endpointsTitle,
    copy.endpointsChartSubtitle,
    copy.endpointsTotalLabel,
    copy.endpointsCountSuffix,
    compactFormatter,
  ]);

  const localeMessages = useMemo(
    () => ({
      sparkline: copy.sparklineMessages,
      lineChart: {
        label: copy.lineLabels.label,
        loading: copy.lineLabels.loading,
        loadingStatus: copy.lineLabels.loadingStatus,
        inspect: copy.lineLabels.inspect,
      },
      xyChart: {
        noData: copy.lineLabels.noData,
        missing: copy.lineLabels.missing,
        dataCaption: copy.lineLabels.dataCaption,
        category: copy.lineLabels.category,
        total: copy.lineLabels.total,
        series: copy.lineLabels.series,
        seriesValue: copy.lineLabels.seriesValue,
        totalValue: copy.lineLabels.totalValue,
      },
    }),
    [copy.sparklineMessages, copy.lineLabels]
  );

  const percentSymbol = locale === "fa" ? "٪" : "%";
  const remainingTokens = Math.max(
    0,
    overview.summary.tokenQuota - overview.summary.tokensUsed
  );
  const latestTokensSample = getLatestSample(overview.sparklines.tokens);
  const latestLatencySample = getLatestSample(overview.sparklines.latency);
  const latestRequestsSample = getLatestSample(overview.sparklines.requests);

  return (
    <LocaleProvider locale={intlLocale} messages={localeMessages}>
      <section aria-label={copy.sectionAriaLabel} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121215] p-5">
            <div className="space-y-2 text-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-zinc-300">
                  {copy.kpiTokensTitle}
                </h2>
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-sky-500/25 bg-sky-500/10 text-sky-300">
                  <Zap className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
                {compactFormatter.format(overview.summary.tokensUsed)}
              </p>
              <p className="text-xs text-zinc-400 tabular-nums">
                {copy.kpiTokensOf}{" "}
                {compactFormatter.format(overview.summary.tokenQuota)} (
                {numberFormatter.format(overview.summary.usagePct)}
                {percentSymbol})
              </p>
            </div>
            <div className="space-y-2">
              <Sparkline
                data={overview.sparklines.tokens}
                labels={dailyCategories}
                label={copy.sparkTokensLabel}
                variant="area"
                color="#38BDF8"
                height={40}
                formatValue={(value) =>
                  `${numberFormatter.format(Math.round(value))} ${copy.tokUnit}`
                }
                messages={copy.sparklineMessages}
              />
              <p className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                <span>{copy.sparkLatestPrefix}</span>
                <span className="font-medium text-zinc-200 tabular-nums">
                  {latestTokensSample !== null
                    ? `${numberFormatter.format(Math.round(latestTokensSample))} ${copy.tokUnit}`
                    : "—"}
                </span>
              </p>
            </div>
          </article>

          <article className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121215] p-5">
            <div className="space-y-2 text-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-zinc-300">
                  {copy.kpiLatencyTitle}
                </h2>
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-300">
                  <Gauge className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
                {numberFormatter.format(overview.summary.avgLatencyMs)}{" "}
                <span className="text-sm font-normal text-zinc-400">
                  {copy.kpiLatencyUnit}
                </span>
              </p>
              <p className="text-xs text-zinc-400">{copy.kpiLatencyHint}</p>
            </div>
            <div className="space-y-2">
              <Sparkline
                data={overview.sparklines.latency}
                labels={dailyCategories}
                label={copy.sparkLatencyLabel}
                variant="area"
                color="#F59E0B"
                height={40}
                invertDelta
                formatValue={(value) =>
                  `${numberFormatter.format(Math.round(value))} ${copy.kpiLatencyUnit}`
                }
                messages={copy.sparklineMessages}
              />
              <p className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                <span>{copy.sparkLatestPrefix}</span>
                <span className="font-medium text-zinc-200 tabular-nums">
                  {latestLatencySample !== null
                    ? `${numberFormatter.format(Math.round(latestLatencySample))} ${copy.kpiLatencyUnit}`
                    : "—"}
                </span>
              </p>
            </div>
          </article>

          <article className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121215] p-5">
            <div className="space-y-2 text-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-zinc-300">
                  {copy.kpiKeysTitle}
                </h2>
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                  <KeyRound className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
                {numberFormatter.format(overview.summary.activeApiKeys)}
              </p>
              <p className="text-xs text-zinc-400 tabular-nums">
                {copy.kpiKeysActiveOf}{" "}
                {numberFormatter.format(overview.summary.totalApiKeys)} ·{" "}
                {copy.kpiKeysHint}
              </p>
            </div>
            <div className="space-y-2">
              <Sparkline
                data={overview.sparklines.requests}
                labels={dailyCategories}
                label={copy.sparkRequestsLabel}
                variant="area"
                color="#10B981"
                height={40}
                formatValue={(value) =>
                  `${numberFormatter.format(Math.round(value))} ${copy.reqUnit}`
                }
                messages={copy.sparklineMessages}
              />
              <p className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                <span>{copy.sparkLatestPrefix}</span>
                <span className="font-medium text-zinc-200 tabular-nums">
                  {latestRequestsSample !== null
                    ? `${numberFormatter.format(Math.round(latestRequestsSample))} ${copy.reqUnit}`
                    : "—"}
                </span>
              </p>
            </div>
          </article>
        </div>

        <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 text-start">
              <h2
                id={metricHeadingId}
                className="text-base font-semibold tracking-tight text-zinc-100"
              >
                {copy.chartTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {overview.summary.loggedTokens14d > 0
                  ? copy.chartSubtitle
                  : copy.chartEmptyHint}
              </p>
            </div>

            <div
              role="group"
              aria-labelledby={metricHeadingId}
              className="inline-flex shrink-0 rounded-lg border border-white/10 bg-[#09090b] p-1"
            >
              <button
                type="button"
                onClick={() => setMetric("tokens")}
                aria-pressed={metric === "tokens"}
                className={cn(
                  "min-h-11 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                  metric === "tokens"
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-300 hover:text-zinc-100"
                )}
              >
                {copy.metricTokens}
              </button>
              <button
                type="button"
                onClick={() => setMetric("requests")}
                aria-pressed={metric === "requests"}
                className={cn(
                  "min-h-11 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                  metric === "requests"
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-300 hover:text-zinc-100"
                )}
              >
                {copy.metricRequests}
              </button>
            </div>
          </div>

          <div className="min-w-0 w-full">
            <LineChart
              series={lineSeries}
              categories={dailyCategories}
              variant="area"
              curve="monotone"
              label={copy.chartTitle}
              labels={copy.lineLabels}
              formatValue={(value) =>
                `${numberFormatter.format(Math.round(value))} ${
                  metric === "tokens" ? copy.tokUnit : copy.reqUnit
                }`
              }
              formatTick={(value) => compactFormatter.format(value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 text-start">
                <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                  {copy.quotaTitle}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {copy.quotaSubtitle}
                </p>
              </div>
              <Link
                href={`/${locale}/dashboard/billing`}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 text-xs font-medium text-sky-300 transition-colors hover:border-sky-400/50 hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <Coins className="size-3.5 shrink-0" aria-hidden="true" />
                {copy.upgradeCta}
              </Link>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
              <QuixProgress
                type="half-arc"
                dir={dir}
                value={overview.summary.usagePct}
                color="#38BDF8"
                size={280}
                paused={prefersReducedMotion}
                details={[
                  "\u200E",
                  `${numberFormatter.format(overview.summary.usagePct)}${percentSymbol} · ${copy.quotaUsedLabel}`,
                ]}
                className="max-w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-start">
              <div className="rounded-xl border border-white/10 bg-[#09090b] p-3">
                <p className="text-xs text-zinc-400">{copy.quotaUsedLabel}</p>
                <p className="mt-1 text-base font-semibold text-zinc-100 tabular-nums">
                  {numberFormatter.format(overview.summary.tokensUsed)}{" "}
                  <span className="text-xs font-medium text-sky-300">
                    ({numberFormatter.format(overview.summary.usagePct)}
                    {percentSymbol})
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#09090b] p-3">
                <p className="text-xs text-zinc-400">
                  {copy.quotaRemainingLabel}
                </p>
                <p className="mt-1 text-base font-semibold text-emerald-300 tabular-nums">
                  {numberFormatter.format(remainingTokens)}
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-7">
            <div className="mb-4 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.endpointsTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {copy.endpointsSubtitle}
              </p>
            </div>

            {endpointChartData === null ? (
              <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#09090b]/60 p-6 text-center text-sm text-zinc-400">
                {copy.endpointsEmpty}
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                <div className="flex min-w-0 justify-center md:col-span-7">
                  <QuixChart
                    type="spend-doughnut"
                    size={360}
                    paused={prefersReducedMotion}
                    data={endpointChartData}
                    className="w-full max-w-[360px]"
                  />
                </div>

                <ul className="space-y-2.5 md:col-span-5">
                  {overview.endpointDistribution.map((item, idx) => {
                    const color =
                      ENDPOINT_PALETTE[idx % ENDPOINT_PALETTE.length];
                    return (
                      <li
                        key={item.endpoint}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <bdi
                            dir="ltr"
                            className="truncate font-mono text-xs text-zinc-200"
                          >
                            {item.endpoint}
                          </bdi>
                        </div>
                        <div className="shrink-0 text-end tabular-nums">
                          <p className="text-xs font-semibold text-zinc-100">
                            {numberFormatter.format(item.sharePct)}
                            {percentSymbol}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {renderBidi(
                              `${compactFormatter.format(item.tokens)} ${copy.endpointsCountSuffix}`
                            )}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    </LocaleProvider>
  );
}
