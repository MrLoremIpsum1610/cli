# Vendor Components Index

Import from `@/components/vendor/quix`:

- `QuixProgress`: `type` = `"timeline" | "step-segments" | "ring-list" | "checklist" | "storage-bar" | "file-upload" | "install" | "half-arc"`; props: `type`, `color?`, `steps?: string | readonly string[]`, `details?: string | readonly string[]`, `size?`, `current?`, `value?`, `paused?`, `speed?`, `dir?: "rtl" | "ltr"`, `className?`
- `QuixToggle`: `type` = `"gradient-dot" | "arrow-swipe" | "label-pill" | "gold-rocker" | "power-gradient" | "carbon" | "sky"`; props: `type`, `color?`, `labels?: string | readonly string[]`, `size?`, `checked?`, `paused?`, `onChange?: (checked: boolean) => void`, `className?`
- `QuixLoader`: `type` = `"dot-grid-percent" | "multi-arc-percent" | "dot-sparkle"`; props: `type`, `size?`, `color?`, `speed?`, `value?`, `text?`, `paused?`, `className?`

Import from `@/components/vendor/quix-charts`:

- `QuixChart`: `type` = `"income-expense" | "spend-doughnut" | "market-pie" | "savings-ring" | "portfolio-donut"`; props: `type`, `color?`, `size?`, `speed?`, `paused?`, `data?: { title?, subtitle?, total?, totalLabel?, labels?, series?: { label?, color?, values: number[] }[], slices?: { label, value, color? }[], saved?, target?, prefix?, suffix?, ctaLabel?, remainingText?, centerPercent?, centerLabel?, sparkline? }`, `className?`

Installed `beui.dev` charts (read-only under `@/components/charts/*`; i18n helper moved to `@/lib/beui-i18n` for `LocaleProvider`):

- `BarChart` (`@/components/charts/bar-chart`, also exports `BarChartPlot`, `BarChartTooltip`, `BarChartLegend`, `BarChartSeries`): required `series: XYSeries[]` (`{ id, name, color, values: (number | null)[] }`), `categories: string[]`; optional `layout?: "grouped" | "stacked"`, `orientation?: "vertical" | "horizontal"`, `sort?`, `max?`, `formatValue?`, `formatTick?`, `label?`, `labels?`
- `Sparkline` (`@/components/charts/sparkline`): required `data: (number | null)[]`, `label: string`; optional `labels?`, `variant?: "line" | "area"`, `curve?: "monotone" | "linear" | "step"`, `color?`, `height?`, `strokeWidth?`, `showDelta?`, `invertDelta?`, `interactive?`, `formatValue?`, `messages?`
- `StatusBar` (`@/components/charts/status-bar`, also exports `StatusBarPlot`, `StatusBarTooltip`, `StatusBarLegend`, `STATUS_BAR_STATUSES`): required `data: StatusBarDatum[]` (`{ id, label, status, description? }`); optional `statuses?: StatusBarStatus[]`, `label?`, `activeId?`, `defaultActiveId?`, `onActiveChange?`, `labels?`
- `VolumeProfile` (`@/components/charts/volume-profile`, also exports `VolumeProfilePlot`, `VolumeProfileTooltip`, `VolumeProfileSummary`): required `data: VolumeProfileBin[]` (`{ id, priceLow, priceHigh, volume }`); optional `label?`, `unit?`, `formatPrice?`, `formatVolume?`, `valueArea?: number | false`, `color?`, `pocColor?`, `activeId?`, `defaultActiveId?`, `onActiveChange?`, `labels?`
- `line-chart`: NOT installed in `src/components/charts/` yet (`line-chart.tsx` absent on disk).
