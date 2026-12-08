"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { StatusBar } from "@/components/charts/status-bar";
import { VolumeProfile } from "@/components/charts/volume-profile";
import { QuixChart } from "@/components/vendor/quix-charts";
import type { AdminOverviewMetrics } from "@/lib/admin-metrics";
import { LocaleProvider } from "@/lib/beui-i18n";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ASSET_COLORS: Record<string, string> = {
  USDT: "#10B981",
  USDC: "#3B82F6",
};
const FALLBACK_ASSET_PALETTE = ["#10B981", "#3B82F6", "#F59E0B", "#8B5CF6"];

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

interface AdminChartsProps {
  locale: Locale;
  copy: Dictionary["admin"]["charts"];
  overview: AdminOverviewMetrics;
}

type ThroughputMetric = "tokens" | "requests";

function formatUtcShortDate(locale: Locale, isoDateOrTimestamp: string): string {
  const date = new Date(isoDateOrTimestamp);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatUtcSlotTimestamp(locale: Locale, timestamp: string): string {
  const date = new Date(timestamp);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
}

export function AdminCharts({ locale, copy, overview }: AdminChartsProps) {
  const [throughputMetric, setThroughputMetric] =
    useState<ThroughputMetric>("tokens");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const metricLabelId = useId();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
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

  const statusData = useMemo(
    () =>
      overview.uptimeHistory.map((slot) => {
        const slotTime = formatUtcSlotTimestamp(locale, slot.timestamp);
        const reqPart = `${numberFormatter.format(slot.requests)} ${copy.reqUnit}`;
        const errPart = `${numberFormatter.format(slot.errors)} ${copy.errUnit}`;
        const latencyPart =
          slot.avgLatencyMs > 0
            ? ` · ${numberFormatter.format(slot.avgLatencyMs)} ${copy.msUnit}`
            : "";

        return {
          id: slot.id,
          label: slotTime,
          status: slot.status,
          description: `${reqPart} · ${errPart}${latencyPart}`,
        };
      }),
    [overview.uptimeHistory, locale, numberFormatter, copy.reqUnit, copy.errUnit, copy.msUnit]
  );

  const barCategories = useMemo(
    () =>
      overview.dailyVolume.map((point) =>
        formatUtcShortDate(locale, `${point.date}T00:00:00Z`)
      ),
    [overview.dailyVolume, locale]
  );

  const barSeries = useMemo(
    () =>
      throughputMetric === "tokens"
        ? [
            {
              id: "tokens",
              name: copy.tokensSeriesName,
              color: "#38BDF8",
              values: overview.dailyVolume.map((point) => point.tokens),
            },
          ]
        : [
            {
              id: "requests",
              name: copy.requestsSeriesName,
              color: "#8B5CF6",
              values: overview.dailyVolume.map((point) => point.requests),
            },
          ],
    [
      throughputMetric,
      overview.dailyVolume,
      copy.tokensSeriesName,
      copy.requestsSeriesName,
    ]
  );

  const revenueChartData = useMemo(
    () => ({
      title: copy.quixRevenueTitle,
      total: `$${numberFormatter.format(overview.summary.confirmedCryptoUsd)}`,
      totalLabel: copy.quixRevenueTotalLabel,
      prefix: "$",
      labels: overview.revenueSeries.map((point) =>
        formatUtcShortDate(locale, `${point.date}T00:00:00Z`)
      ),
      series: [
        {
          label: copy.confirmedLabel,
          color: "#10B981",
          values: overview.revenueSeries.map((point) => point.confirmedUsd),
        },
        {
          label: copy.pendingLabel,
          color: "#F59E0B",
          values: overview.revenueSeries.map((point) => point.pendingUsd),
        },
      ],
    }),
    [
      copy.quixRevenueTitle,
      copy.quixRevenueTotalLabel,
      copy.confirmedLabel,
      copy.pendingLabel,
      locale,
      numberFormatter,
      overview.summary.confirmedCryptoUsd,
      overview.revenueSeries,
    ]
  );

  const assetPieData = useMemo(() => {
    if (overview.assetShares.length === 0) return null;
    const totalCryptoUsd =
      overview.summary.confirmedCryptoUsd + overview.summary.pendingCryptoUsd;
    const slices = overview.assetShares.map((item, idx) => ({
      label: item.asset,
      value: item.amountUsd,
      color:
        ASSET_COLORS[item.asset.toUpperCase()] ??
        FALLBACK_ASSET_PALETTE[idx % FALLBACK_ASSET_PALETTE.length],
    }));

    return {
      title: copy.quixAssetTitle,
      subtitle: copy.quixAssetSubtitle,
      total: `$${numberFormatter.format(totalCryptoUsd)}`,
      totalLabel: copy.quixAssetTotalLabel,
      prefix: "$",
      slices,
    };
  }, [
    copy.quixAssetTitle,
    copy.quixAssetSubtitle,
    copy.quixAssetTotalLabel,
    numberFormatter,
    overview.assetShares,
    overview.summary.confirmedCryptoUsd,
    overview.summary.pendingCryptoUsd,
  ]);

  const localeMessages = useMemo(
    () => ({
      statusBar: copy.statusLabels,
      barChart: {
        label: copy.barLabels.label,
        inspect: copy.barLabels.inspect,
      },
      xyChart: {
        noData: copy.barLabels.noData,
        missing: copy.barLabels.missing,
        dataCaption: copy.barLabels.dataCaption,
        category: copy.barLabels.category,
        total: copy.barLabels.total,
        series: copy.barLabels.series,
        seriesValue: copy.barLabels.seriesValue,
        totalValue: copy.barLabels.totalValue,
      },
      volumeProfile: copy.volumeLabels,
    }),
    [copy.statusLabels, copy.barLabels, copy.volumeLabels]
  );

  return (
    <LocaleProvider locale={intlLocale} messages={localeMessages}>
      <section aria-label={copy.throughputTitle} className="space-y-6">
        <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
          <div className="mb-4 flex flex-col gap-1 text-start">
            <h2 className="text-base font-semibold tracking-tight text-zinc-100">
              {copy.uptimeTitle}
            </h2>
            <p className="text-sm text-zinc-400">{copy.uptimeSubtitle}</p>
          </div>
          <div className="min-w-0 w-full">
            <StatusBar
              data={statusData}
              label={copy.uptimeTitle}
              labels={copy.statusLabels}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-7">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 text-start">
                <h2
                  id={metricLabelId}
                  className="text-base font-semibold tracking-tight text-zinc-100"
                >
                  {copy.throughputTitle}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {copy.throughputSubtitle}
                </p>
              </div>
              <div
                role="group"
                aria-labelledby={metricLabelId}
                className="inline-flex shrink-0 rounded-lg border border-white/10 bg-[#09090b] p-1"
              >
                <button
                  type="button"
                  onClick={() => setThroughputMetric("tokens")}
                  aria-pressed={throughputMetric === "tokens"}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors",
                    throughputMetric === "tokens"
                      ? "bg-zinc-100 text-zinc-950"
                      : "text-zinc-300 hover:text-zinc-100"
                  )}
                >
                  {copy.metricTokens}
                </button>
                <button
                  type="button"
                  onClick={() => setThroughputMetric("requests")}
                  aria-pressed={throughputMetric === "requests"}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors",
                    throughputMetric === "requests"
                      ? "bg-zinc-100 text-zinc-950"
                      : "text-zinc-300 hover:text-zinc-100"
                  )}
                >
                  {copy.metricRequests}
                </button>
              </div>
            </div>

            <div className="min-w-0 w-full">
              <BarChart
                series={barSeries}
                categories={barCategories}
                label={copy.throughputTitle}
                labels={copy.barLabels}
                formatValue={(value) => numberFormatter.format(value)}
                formatTick={(value) => compactFormatter.format(value)}
              />
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-5">
            <div className="mb-5 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.latencyTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {renderBidi(copy.latencySubtitle)}
              </p>
            </div>

            <div className="min-w-0 w-full">
              <VolumeProfile
                data={overview.latencyBins}
                label={copy.latencyTitle}
                unit={copy.volumeLabels.unit}
                color="#3B82F6"
                tailColor="#334155"
                pocColor="#F59E0B"
                formatPrice={(ms) => `${numberFormatter.format(ms)} ${copy.msUnit}`}
                formatVolume={(count) => numberFormatter.format(count)}
                labels={copy.volumeLabels}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
            <div className="mb-4 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.revenueCardTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {copy.revenueCardSubtitle}
              </p>
            </div>
            <div className="flex min-w-0 justify-center overflow-hidden rounded-xl border border-white/10 bg-[#09090b] p-3">
              <QuixChart
                type="income-expense"
                size={420}
                paused={prefersReducedMotion}
                data={revenueChartData}
                className="w-full max-w-[420px]"
              />
            </div>
            <div className="sr-only">
              <table>
                <caption>{copy.revenueTableCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{copy.periodCol}</th>
                    <th scope="col">{copy.confirmedLabel}</th>
                    <th scope="col">{copy.pendingLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.revenueSeries.map((point) => (
                    <tr key={point.date}>
                      <th scope="row">
                        {formatUtcShortDate(locale, `${point.date}T00:00:00Z`)}
                      </th>
                      <td>${numberFormatter.format(point.confirmedUsd)}</td>
                      <td>${numberFormatter.format(point.pendingUsd)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
            <div className="mb-4 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.assetsCardTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {copy.assetsCardSubtitle}
              </p>
            </div>
            {assetPieData ? (
              <>
                <div className="flex min-w-0 justify-center overflow-hidden rounded-xl border border-white/10 bg-[#09090b] p-3">
                  <QuixChart
                    type="market-pie"
                    size={420}
                    paused={prefersReducedMotion}
                    data={assetPieData}
                    className="w-full max-w-[420px]"
                  />
                </div>
                <div className="sr-only">
                  <table>
                    <caption>{copy.assetsTableCaption}</caption>
                    <thead>
                      <tr>
                        <th scope="col">{copy.assetCol}</th>
                        <th scope="col">{copy.amountCol}</th>
                        <th scope="col">{copy.shareCol}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.assetShares.map((item) => (
                        <tr key={item.asset}>
                          <th scope="row">{item.asset}</th>
                          <td>${numberFormatter.format(item.amountUsd)}</td>
                          <td>
                            {numberFormatter.format(item.sharePct)}
                            {locale === "fa" ? "٪" : "%"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="rounded-xl border border-white/10 bg-[#09090b] px-4 py-12 text-center text-sm text-zinc-400">
                {copy.emptyAssets}
              </p>
            )}
          </div>
        </div>
      </section>
    </LocaleProvider>
  );
}
