"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { Coins, KeyRound } from "lucide-react";
import { LineChart } from "@/components/charts/line-chart";
import { Sparkline } from "@/components/charts/sparkline";
import { useDashboardWorkspace } from "@/components/dashboard/dashboard-workspace-context";
import { formatDashboardDate } from "@/components/dashboard/utils";
import { QuixProgress } from "@/components/vendor/quix";
import { LocaleProvider } from "@/lib/beui-i18n";
import {
  splitBidiRuns,
  type Dictionary,
  type Direction,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ENDPOINT_PALETTE = ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"];
const DONUT_RADIUS = 74;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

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
}

type ConsumptionMetric = "tokens" | "requests";

export function UsageOverview({ locale, dir, copy }: UsageOverviewProps) {
  const { overview } = useDashboardWorkspace();
  const [metric, setMetric] = useState<ConsumptionMetric>("tokens");
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null);
  const [hoveredEndpoint, setHoveredEndpoint] = useState<string | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const metricHeadingId = useId();
  const donutHeadingId = useId();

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
        formatDashboardDate(locale, point.date, "short")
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

  const donutSegments = useMemo(() => {
    const positiveItems = overview.endpointDistribution.filter(
      (item) => item.tokens > 0
    );
    const total = positiveItems.reduce((sum, item) => sum + item.tokens, 0);
    if (total <= 0) return [];

    const hasMultiple = positiveItems.length > 1;
    let cursor = 0;

    return positiveItems.map((item, idx) => {
      const rawArc = (item.tokens / total) * DONUT_CIRCUMFERENCE;
      const gap = hasMultiple ? Math.min(4, rawArc * 0.25) : 0;
      const dashLen = Math.max(1.5, rawArc - gap);
      const offset = -(cursor + gap / 2);
      cursor += rawArc;

      return {
        ...item,
        color: ENDPOINT_PALETTE[idx % ENDPOINT_PALETTE.length],
        dashLen,
        offset,
      };
    });
  }, [overview.endpointDistribution]);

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

  const kpiCards = useMemo(() => {
    const latestTokens = getLatestSample(overview.sparklines.tokens);
    const latestLatency = getLatestSample(overview.sparklines.latency);
    const latestRequests = getLatestSample(overview.sparklines.requests);

    return [
      {
        id: "tokens",
        title: copy.kpiTokensTitle,
        metaTag: `${numberFormatter.format(overview.summary.usagePct)}${percentSymbol}`,
        primaryValue: (
          <>{compactFormatter.format(overview.summary.tokensUsed)}</>
        ),
        subline: (
          <>
            {copy.kpiTokensOf}{" "}
            {compactFormatter.format(overview.summary.tokenQuota)}
          </>
        ),
        series: overview.sparklines.tokens,
        sparkLabel: copy.sparkTokensLabel,
        color: "#38BDF8",
        invertDelta: false,
        formatSparkValue: (value: number) =>
          `${numberFormatter.format(Math.round(value))} ${copy.tokUnit}`,
        latestText:
          latestTokens !== null
            ? `${numberFormatter.format(Math.round(latestTokens))} ${copy.tokUnit}`
            : copy.sparkLatestEmpty,
      },
      {
        id: "latency",
        title: copy.kpiLatencyTitle,
        metaTag:
          overview.summary.loggedRequests14d > 0
            ? `${numberFormatter.format(overview.summary.loggedRequests14d)} ${copy.reqUnit}`
            : copy.sparkLatestEmpty,
        primaryValue: (
          <>
            {numberFormatter.format(overview.summary.avgLatencyMs)}{" "}
            <span className="text-sm font-normal text-zinc-400">
              {copy.kpiLatencyUnit}
            </span>
          </>
        ),
        subline: <>{copy.kpiLatencyHint}</>,
        series: overview.sparklines.latency,
        sparkLabel: copy.sparkLatencyLabel,
        color: "#F59E0B",
        invertDelta: true,
        formatSparkValue: (value: number) =>
          `${numberFormatter.format(Math.round(value))} ${copy.kpiLatencyUnit}`,
        latestText:
          latestLatency !== null
            ? `${numberFormatter.format(Math.round(latestLatency))} ${copy.kpiLatencyUnit}`
            : copy.sparkLatestEmpty,
      },
      {
        id: "keys",
        title: copy.kpiKeysTitle,
        metaTag: `${numberFormatter.format(overview.summary.activeApiKeys)}/${numberFormatter.format(overview.summary.totalApiKeys)}`,
        primaryValue: (
          <>{numberFormatter.format(overview.summary.activeApiKeys)}</>
        ),
        subline: (
          <>
            {copy.kpiKeysActiveOf}{" "}
            {numberFormatter.format(overview.summary.totalApiKeys)} ·{" "}
            {copy.kpiKeysHint}
          </>
        ),
        series: overview.sparklines.requests,
        sparkLabel: copy.sparkRequestsLabel,
        color: "#10B981",
        invertDelta: false,
        formatSparkValue: (value: number) =>
          `${numberFormatter.format(Math.round(value))} ${copy.reqUnit}`,
        latestText:
          latestRequests !== null
            ? `${numberFormatter.format(Math.round(latestRequests))} ${copy.reqUnit}`
            : copy.sparkLatestEmpty,
      },
    ];
  }, [
    overview.sparklines,
    overview.summary,
    copy,
    numberFormatter,
    compactFormatter,
    percentSymbol,
  ]);

  const activeEndpointKey = hoveredEndpoint ?? selectedEndpoint;
  const activeSlice =
    donutSegments.find((seg) => seg.endpoint === activeEndpointKey) ?? null;

  return (
    <LocaleProvider locale={intlLocale} messages={localeMessages}>
      <section aria-label={copy.sectionAriaLabel} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kpiCards.map((card) => {
            const hasSamples = card.series.some(
              (val) => typeof val === "number" && Number.isFinite(val)
            );

            return (
              <article
                key={card.id}
                className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121215] p-5"
              >
                <div className="space-y-1.5 text-start">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-sm font-medium text-zinc-300">
                      {card.title}
                    </h2>
                    <span className="text-xs font-medium text-zinc-400 tabular-nums">
                      {card.metaTag}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "text-2xl font-semibold text-zinc-50 tabular-nums",
                      locale === "en" && "tracking-tight"
                    )}
                  >
                    {card.primaryValue}
                  </p>
                  <p className="text-xs text-zinc-400 tabular-nums">
                    {card.subline}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex min-h-[40px] items-center">
                    {hasSamples ? (
                      <Sparkline
                        data={card.series}
                        labels={dailyCategories}
                        label={card.sparkLabel}
                        variant="area"
                        color={card.color}
                        height={40}
                        invertDelta={card.invertDelta}
                        formatValue={card.formatSparkValue}
                        messages={copy.sparklineMessages}
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label={card.sparkLabel}
                        className="h-px w-full bg-white/15"
                      />
                    )}
                  </div>
                  <p className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                    <span>{copy.sparkLatestPrefix}</span>
                    <span className="font-medium text-zinc-200 tabular-nums">
                      {card.latestText}
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 text-start">
              <h2
                id={metricHeadingId}
                className={cn(
                  "text-base font-semibold text-zinc-100",
                  locale === "en" && "tracking-tight"
                )}
              >
                {copy.chartTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {overview.summary.loggedTokens14d > 0
                  ? copy.chartSubtitle
                  : copy.chartEmptyHint}
              </p>
            </div>

            {overview.summary.loggedTokens14d > 0 ? (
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
                      ? "bg-white/12 text-zinc-50 border border-white/15"
                      : "border border-transparent text-zinc-300 hover:text-zinc-100"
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
                      ? "bg-white/12 text-zinc-50 border border-white/15"
                      : "border border-transparent text-zinc-300 hover:text-zinc-100"
                  )}
                >
                  {copy.metricRequests}
                </button>
              </div>
            ) : null}
          </div>

          {overview.summary.loggedTokens14d === 0 ? (
            <div className="flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-white/15 bg-[#09090b]/60 p-6 text-center">
              <p className="max-w-md text-sm leading-relaxed text-zinc-400">
                {copy.chartEmptyHint}
              </p>
              <a
                href="#api-keys-section"
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-sky-400/40 bg-sky-500/15 px-4 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <KeyRound className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.chartEmptyCta}</span>
              </a>
            </div>
          ) : (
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
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 text-start">
                <h2
                  className={cn(
                    "text-base font-semibold text-zinc-100",
                    locale === "en" && "tracking-tight"
                  )}
                >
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
                details={[percentSymbol, copy.quotaUsedLabel]}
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

          <div
            aria-labelledby={donutHeadingId}
            className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-7"
          >
            <div className="mb-5 text-start">
              <h2
                id={donutHeadingId}
                className={cn(
                  "text-base font-semibold text-zinc-100",
                  locale === "en" && "tracking-tight"
                )}
              >
                {copy.endpointsTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {copy.endpointsSubtitle}
              </p>
            </div>

            {donutSegments.length === 0 ? (
              <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#09090b]/60 p-6 text-center text-sm text-zinc-400">
                {copy.endpointsEmpty}
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                <div className="relative mx-auto flex size-[220px] items-center justify-center md:col-span-5">
                  <svg
                    viewBox="0 0 200 200"
                    role="img"
                    aria-labelledby={donutHeadingId}
                    className="size-full"
                  >
                    <circle
                      cx="100"
                      cy="100"
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke="rgba(255,255,255,0.07)"
                      strokeWidth={18}
                    />
                    {donutSegments.map((segment) => {
                      const isActive = activeEndpointKey === segment.endpoint;
                      const isDimmed =
                        activeEndpointKey !== null && !isActive;

                      return (
                        <circle
                          key={segment.endpoint}
                          cx="100"
                          cy="100"
                          r={DONUT_RADIUS}
                          fill="none"
                          stroke={segment.color}
                          strokeWidth={isActive ? 21 : 18}
                          strokeLinecap="butt"
                          strokeDasharray={`${segment.dashLen} ${DONUT_CIRCUMFERENCE - segment.dashLen}`}
                          strokeDashoffset={segment.offset}
                          transform="rotate(-90 100 100)"
                          opacity={isDimmed ? 0.35 : 1}
                          tabIndex={0}
                          role="button"
                          aria-pressed={selectedEndpoint === segment.endpoint}
                          aria-label={`${segment.endpoint}: ${numberFormatter.format(segment.sharePct)}${percentSymbol}`}
                          onMouseEnter={() =>
                            setHoveredEndpoint(segment.endpoint)
                          }
                          onMouseLeave={() => setHoveredEndpoint(null)}
                          onFocus={() => setHoveredEndpoint(segment.endpoint)}
                          onBlur={() => setHoveredEndpoint(null)}
                          onClick={() =>
                            setSelectedEndpoint((prev) =>
                              prev === segment.endpoint
                                ? null
                                : segment.endpoint
                            )
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              setSelectedEndpoint((prev) =>
                                prev === segment.endpoint
                                  ? null
                                  : segment.endpoint
                              );
                            }
                          }}
                          className={cn(
                            "cursor-pointer outline-none focus-visible:opacity-100",
                            !prefersReducedMotion &&
                              "transition-[stroke-width,opacity] duration-150"
                          )}
                        />
                      );
                    })}
                  </svg>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                    {activeSlice ? (
                      <>
                        <span className="text-2xl font-semibold text-zinc-50 tabular-nums">
                          {numberFormatter.format(activeSlice.sharePct)}
                          {percentSymbol}
                        </span>
                        <bdi
                          dir="ltr"
                          className="mt-0.5 max-w-full truncate font-mono text-xs text-sky-300"
                        >
                          {activeSlice.endpoint}
                        </bdi>
                        <span className="mt-0.5 text-[11px] text-zinc-400 tabular-nums">
                          {renderBidi(
                            `${compactFormatter.format(activeSlice.tokens)} ${copy.endpointsCountSuffix}`
                          )}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl font-semibold text-zinc-50 tabular-nums">
                          {compactFormatter.format(
                            overview.summary.loggedTokens14d
                          )}
                        </span>
                        <span className="mt-1 text-xs text-zinc-400">
                          {copy.endpointsTotalLabel}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <ul className="space-y-2.5 md:col-span-7">
                  {donutSegments.map((segment) => {
                    const isActive = activeEndpointKey === segment.endpoint;

                    return (
                      <li key={segment.endpoint}>
                        <button
                          type="button"
                          aria-pressed={selectedEndpoint === segment.endpoint}
                          onMouseEnter={() =>
                            setHoveredEndpoint(segment.endpoint)
                          }
                          onMouseLeave={() => setHoveredEndpoint(null)}
                          onFocus={() => setHoveredEndpoint(segment.endpoint)}
                          onBlur={() => setHoveredEndpoint(null)}
                          onClick={() =>
                            setSelectedEndpoint((prev) =>
                              prev === segment.endpoint
                                ? null
                                : segment.endpoint
                            )
                          }
                          className={cn(
                            "flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                            isActive
                              ? "border-sky-400/50 bg-white/[0.06]"
                              : "border-white/10 bg-[#09090b] hover:border-white/25"
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="size-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: segment.color }}
                            />
                            <bdi
                              dir="ltr"
                              className="truncate font-mono text-xs text-zinc-200"
                            >
                              {segment.endpoint}
                            </bdi>
                          </div>
                          <div className="shrink-0 text-end tabular-nums">
                            <p className="text-xs font-semibold text-zinc-100">
                              {numberFormatter.format(segment.sharePct)}
                              {percentSymbol}
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {renderBidi(
                                `${compactFormatter.format(segment.tokens)} ${copy.endpointsCountSuffix}`
                              )}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <table className="sr-only">
                  <caption>{copy.endpointsTableCaption}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{copy.endpointsColEndpoint}</th>
                      <th scope="col">{copy.endpointsColShare}</th>
                      <th scope="col">{copy.endpointsColTokens}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donutSegments.map((segment) => (
                      <tr key={segment.endpoint}>
                        <th scope="row">{segment.endpoint}</th>
                        <td>
                          {numberFormatter.format(segment.sharePct)}
                          {percentSymbol}
                        </td>
                        <td>{numberFormatter.format(segment.tokens)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </LocaleProvider>
  );
}
