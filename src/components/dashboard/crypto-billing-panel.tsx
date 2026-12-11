"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Check,
  Coins,
  Copy,
  Eye,
  FileText,
  Receipt,
  Terminal,
} from "lucide-react";
import { toast } from "sonner";
import {
  copyToClipboard,
  formatDashboardDate,
} from "@/components/dashboard/utils";
import { QuixProgress, QuixToggle } from "@/components/vendor/quix";
import type { SerializedCryptoInvoice } from "@/lib/crypto-billing";
import type { Dictionary, Direction, Locale } from "@/lib/i18n";
import type { BillablePlan, CryptoAsset } from "@/lib/validators/dashboard";
import { cn } from "@/lib/utils";

type CopiedField = "code" | "address" | "tx";

interface CryptoBillingPanelProps {
  locale: Locale;
  dir: Direction;
  copy: Dictionary["dashboard"]["billing"];
  planNames: Dictionary["dashboard"]["shell"]["plans"];
  currentUser: {
    plan: string;
    tokenQuota: number;
    tokensUsed: number;
  };
  initialInvoices: SerializedCryptoInvoice[];
  allowWebhookSimulation: boolean;
}

const BILLABLE_PLAN_OPTIONS: readonly BillablePlan[] = ["PRO", "ENTERPRISE"];

const BILLABLE_PLAN_CONFIG: Record<
  BillablePlan,
  { amountUsd: number; tokenQuota: number }
> = {
  PRO: { amountUsd: 49, tokenQuota: 5_000_000 },
  ENTERPRISE: { amountUsd: 199, tokenQuota: 50_000_000 },
};

const ASSET_OPTIONS: readonly {
  asset: CryptoAsset;
  network: "TRC-20" | "ERC-20";
}[] = [
  { asset: "USDT", network: "TRC-20" },
  { asset: "USDC", network: "ERC-20" },
];

const STATUS_BADGE_STYLES: Record<string, string> = {
  CONFIRMED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  PENDING: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  EXPIRED: "border-white/15 bg-white/5 text-zinc-300",
};

function TetherMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 339.43 295.27"
      aria-hidden="true"
      className="size-5 shrink-0"
    >
      <path
        d="m62.15 1.45-61.89 130a2.52 2.52 0 0 0 .54 2.94l167.15 160.17a2.55 2.55 0 0 0 3.53 0L338.63 134.4a2.52 2.52 0 0 0 .54-2.94l-61.89-130A2.5 2.5 0 0 0 275 0H64.45a2.5 2.5 0 0 0-2.3 1.45Z"
        fill="#50af95"
        fillRule="evenodd"
      />
      <path
        d="M191.19 144.8c-1.2.09-7.4.46-21.23.46-11 0-18.81-.33-21.55-.46-42.51-1.87-74.24-9.27-74.24-18.13s31.73-16.25 74.24-18.15v28.91c2.78.2 10.74.67 21.74.67 13.2 0 19.81-.55 21-.66v-28.9c42.42 1.89 74.08 9.29 74.08 18.13s-31.65 16.24-74.08 18.12Zm0-39.25V79.68h59.2V40.23H89.21v39.45h59.19v25.86c-48.11 2.21-84.29 11.74-84.29 23.16s36.18 20.94 84.29 23.16v82.9h42.78v-82.93c48-2.21 84.12-11.73 84.12-23.14s-36.09-20.93-84.12-23.15Zm0 0Z"
        fill="#fff"
        fillRule="evenodd"
      />
    </svg>
  );
}

function UsdcMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className="size-5 shrink-0"
    >
      <path
        d="M48 95C73.9574 95 95 73.9574 95 48C95 22.0426 73.9574 1 48 1C22.0426 1 1 22.0426 1 48C1 73.9574 22.0426 95 48 95Z"
        fill="#0B53BF"
      />
      <path
        d="M56.4609 13.7778V19.8291C68.5341 23.4716 77.3759 34.6928 77.3759 47.9997C77.3759 61.3066 68.5341 72.5278 56.4609 76.1703V82.2216C71.8534 78.4616 83.2509 64.5672 83.2509 47.9997C83.2509 31.4322 71.8534 17.5378 56.4609 13.7778Z"
        fill="white"
      />
      <path
        d="M18.625 47.9997C18.625 34.6928 27.4669 23.4716 39.54 19.8291V13.7778C24.1475 17.5378 12.75 31.4322 12.75 47.9997C12.75 64.5672 24.1475 78.4616 39.54 82.2216V76.1703C27.4669 72.5572 18.625 61.3066 18.625 47.9997Z"
        fill="white"
      />
      <path
        d="M60.6319 54.5506C60.6319 42.5362 41.8025 47.4713 41.8025 40.8325C41.8025 38.4531 43.7119 36.9256 47.3544 36.9256C51.7019 36.9256 53.2 39.0406 53.67 41.89H59.6625C59.1279 36.5426 56.0588 33.1662 50.9382 32.1604V27.4375H45.0632V31.9918C39.4534 32.7062 35.9275 35.973 35.9275 40.8325C35.9275 52.9056 54.7863 48.3819 54.7863 54.9031C54.7863 57.3706 52.4069 59.0156 48.3825 59.0156C43.1244 59.0156 41.3913 56.695 40.745 53.4931H34.8994C35.2781 59.3502 38.8897 63.0159 45.0632 63.9307V68.5625H50.9382V63.9923C56.9633 63.2139 60.6319 59.7089 60.6319 54.5506Z"
        fill="white"
      />
    </svg>
  );
}

export function CryptoBillingPanel({
  locale,
  dir,
  copy,
  planNames,
  currentUser,
  initialInvoices,
  allowWebhookSimulation,
}: CryptoBillingPanelProps) {
  const router = useRouter();
  const [currentPlan, setCurrentPlan] = useState(currentUser.plan);
  const [currentQuota, setCurrentQuota] = useState(currentUser.tokenQuota);
  const [currentUsed, setCurrentUsed] = useState(currentUser.tokensUsed);
  const [invoices, setInvoices] =
    useState<SerializedCryptoInvoice[]>(initialInvoices);
  const [activeInvoiceId, setActiveInvoiceId] = useState<string | null>(
    () =>
      initialInvoices.find((item) => item.status === "PENDING")?.id ??
      initialInvoices[0]?.id ??
      null
  );
  const [selectedPlan, setSelectedPlan] = useState<BillablePlan>(() =>
    currentUser.plan === "PRO" ? "ENTERPRISE" : "PRO"
  );
  const [selectedAsset, setSelectedAsset] = useState<CryptoAsset>("USDT");
  const [isCreating, setIsCreating] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulateError, setSimulateError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<CopiedField | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const checkoutTitleId = useId();
  const planGroupId = useId();
  const assetGroupId = useId();
  const settlementTitleId = useId();
  const captionId = useId();
  const hintId = useId();

  useEffect(() => {
    setCurrentPlan(currentUser.plan);
    setCurrentQuota(currentUser.tokenQuota);
    setCurrentUsed(currentUser.tokensUsed);
  }, [currentUser.plan, currentUser.tokenQuota, currentUser.tokensUsed]);

  useEffect(() => {
    setInvoices(initialInvoices);
  }, [initialInvoices]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US"),
    [locale]
  );

  const activeInvoice = useMemo(
    () =>
      invoices.find((item) => item.id === activeInvoiceId) ??
      invoices[0] ??
      null,
    [invoices, activeInvoiceId]
  );

  const usagePct =
    currentQuota > 0
      ? Math.min(100, Math.round((currentUsed / currentQuota) * 100))
      : 0;
  const percentSymbol = locale === "fa" ? "٪" : "%";
  const currentPlanLabel =
    planNames[currentPlan as keyof typeof planNames] ?? currentPlan;

  async function handleCopyValue(field: CopiedField, value: string) {
    const succeeded = await copyToClipboard(value);

    if (!succeeded) {
      toast.error(copy.settlement.copyError);
      return;
    }

    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    setCopiedField(field);
    copyTimerRef.current = setTimeout(() => {
      setCopiedField(null);
      copyTimerRef.current = null;
    }, 2000);
  }

  async function handleCreateCheckout() {
    if (isCreating) return;
    setIsCreating(true);
    setCheckoutError(null);
    setSimulateError(null);

    const network = selectedAsset === "USDT" ? "TRC-20" : "ERC-20";

    try {
      const response = await fetch("/api/billing/crypto/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: selectedPlan,
          asset: selectedAsset,
          network,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { invoice?: SerializedCryptoInvoice; error?: string }
        | null;

      if (!response.ok || !payload?.invoice) {
        const message = payload?.error || copy.checkout.createError;
        setCheckoutError(message);
        toast.error(message);
        return;
      }

      setInvoices((prev) => [payload.invoice!, ...prev]);
      setActiveInvoiceId(payload.invoice.id);
      toast.success(copy.checkout.createSuccess);
      router.refresh();
    } catch {
      setCheckoutError(copy.checkout.createError);
      toast.error(copy.checkout.createError);
    } finally {
      setIsCreating(false);
    }
  }

  async function handleSimulateWebhook(targetInvoice: SerializedCryptoInvoice) {
    if (isSimulating || targetInvoice.status !== "PENDING") return;
    setIsSimulating(true);
    setSimulateError(null);

    try {
      const response = await fetch("/api/billing/crypto/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId: targetInvoice.id }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            invoice?: SerializedCryptoInvoice;
            user?: {
              plan: string;
              tokenQuota: number;
              tokensUsed: number;
            };
            error?: string;
          }
        | null;

      if (!response.ok || !payload?.ok || !payload.invoice) {
        const message = payload?.error || copy.settlement.simulateError;
        setSimulateError(message);
        toast.error(message);
        return;
      }

      setInvoices((prev) =>
        prev.map((item) =>
          item.id === payload.invoice!.id ? payload.invoice! : item
        )
      );
      setActiveInvoiceId(payload.invoice.id);

      if (payload.user) {
        setCurrentPlan(payload.user.plan);
        setCurrentQuota(payload.user.tokenQuota);
        setCurrentUsed(payload.user.tokensUsed);
      }

      toast.success(copy.settlement.simulateSuccess);
      router.refresh();
    } catch {
      setSimulateError(copy.settlement.simulateError);
      toast.error(copy.settlement.simulateError);
    } finally {
      setIsSimulating(false);
    }
  }

  return (
    <div dir={dir} className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
          <p className="text-xs text-zinc-400">{copy.summary.currentPlanLabel}</p>
          <p className="mt-2">
            <bdi
              dir="ltr"
              className="inline-block rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-sm font-semibold text-sky-300"
            >
              {currentPlanLabel}
            </bdi>
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
          <p className="text-xs text-zinc-400">{copy.summary.quotaLabel}</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50 tabular-nums">
            {numberFormatter.format(currentQuota)}{" "}
            <span className="text-sm font-normal text-zinc-400">
              {copy.summary.tokensUnit}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
          <p className="text-xs text-zinc-400">{copy.summary.usedLabel}</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50 tabular-nums">
            {numberFormatter.format(currentUsed)}{" "}
            <span className="text-sm font-medium text-emerald-300">
              ({numberFormatter.format(usagePct)}
              {percentSymbol})
            </span>
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section
          aria-labelledby={checkoutTitleId}
          className="min-w-0 space-y-5 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-6"
        >
          <div className="border-b border-white/10 pb-4 text-start">
            <div className="flex items-center gap-2">
              <Coins className="size-4 text-sky-400" aria-hidden="true" />
              <h2
                id={checkoutTitleId}
                className={cn(
                  "text-lg font-semibold text-zinc-100",
                  locale === "en" && "tracking-tight"
                )}
              >
                {copy.checkout.title}
              </h2>
            </div>
            <p className="mt-1 text-sm text-zinc-400">
              {copy.checkout.subtitle}
            </p>
          </div>

          <div className="space-y-2.5 text-start">
            <span
              id={planGroupId}
              className="block text-xs font-medium text-zinc-300"
            >
              {copy.checkout.planGroupLabel}
            </span>

            <div
              role="group"
              aria-labelledby={planGroupId}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {BILLABLE_PLAN_OPTIONS.map((planKey) => {
                const config = BILLABLE_PLAN_CONFIG[planKey];
                const isSelected = selectedPlan === planKey;
                const isCurrent = currentPlan === planKey;
                const planTitle =
                  planNames[planKey as keyof typeof planNames] ?? planKey;
                const description =
                  planKey === "PRO"
                    ? copy.checkout.proDescription
                    : copy.checkout.enterpriseDescription;

                return (
                  <button
                    key={planKey}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedPlan(planKey);
                      if (checkoutError) setCheckoutError(null);
                    }}
                    className={cn(
                      "flex min-h-11 w-full cursor-pointer flex-col justify-between gap-3 rounded-xl border p-4 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                      isSelected
                        ? "border-sky-400/60 bg-sky-500/10"
                        : "border-white/10 bg-[#09090b] hover:border-white/25"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <bdi
                        dir="ltr"
                        className="inline-block font-mono text-sm font-semibold text-zinc-100"
                      >
                        {planTitle}
                      </bdi>
                      {isCurrent ? (
                        <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          {copy.checkout.activePlanBadge}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <bdi
                        dir="ltr"
                        className="inline-block font-mono text-2xl font-semibold text-zinc-50 tabular-nums"
                      >
                        ${config.amountUsd}
                      </bdi>
                      <span className="text-xs text-zinc-400">
                        {copy.checkout.perMonth}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-medium text-sky-300 tabular-nums">
                        {numberFormatter.format(config.tokenQuota)}{" "}
                        {copy.checkout.quotaSuffix}
                      </p>
                      <p className="text-xs leading-relaxed text-zinc-400">
                        {description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 text-start">
            <span
              id={assetGroupId}
              className="block text-xs font-medium text-zinc-300"
            >
              {copy.checkout.assetGroupLabel}
            </span>

            <div
              role="group"
              aria-labelledby={assetGroupId}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {ASSET_OPTIONS.map(({ asset }) => {
                const isSelected = selectedAsset === asset;
                const assetLabel =
                  asset === "USDT"
                    ? copy.checkout.usdtLabel
                    : copy.checkout.usdcLabel;
                const networkLabel =
                  asset === "USDT"
                    ? copy.checkout.usdtNetwork
                    : copy.checkout.usdcNetwork;
                const note =
                  asset === "USDT"
                    ? copy.checkout.usdtNote
                    : copy.checkout.usdcNote;

                return (
                  <button
                    key={asset}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedAsset(asset);
                      if (checkoutError) setCheckoutError(null);
                    }}
                    className={cn(
                      "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                      isSelected
                        ? "border-emerald-400/60 bg-emerald-500/10"
                        : "border-white/10 bg-[#09090b] hover:border-white/25"
                    )}
                  >
                    {asset === "USDT" ? <TetherMark /> : <UsdcMark />}
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-zinc-100">
                        <bdi dir="ltr" className="inline-block font-mono">
                          {assetLabel} · {networkLabel}
                        </bdi>
                      </p>
                      <p className="text-xs text-zinc-400">{note}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => void handleCreateCheckout()}
              disabled={isCreating}
              aria-busy={isCreating}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-sky-400/40 bg-sky-500 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <Receipt className="size-4 shrink-0" aria-hidden="true" />
              <span>
                {isCreating
                  ? copy.checkout.submittingButton
                  : copy.checkout.submitButton}
              </span>
            </button>

            {checkoutError ? (
              <p role="alert" className="text-xs font-medium text-rose-400">
                {checkoutError}
              </p>
            ) : null}
          </div>
        </section>

        <section
          aria-labelledby={settlementTitleId}
          className="min-w-0 space-y-5 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 text-start">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-emerald-400" aria-hidden="true" />
              <h2
                id={settlementTitleId}
                className={cn(
                  "text-lg font-semibold text-zinc-100",
                  locale === "en" && "tracking-tight"
                )}
              >
                {copy.settlement.title}
              </h2>
            </div>

            {activeInvoice ? (
              <div className="flex flex-wrap items-center gap-2">
                <bdi
                  dir="ltr"
                  className="inline-block rounded-md border border-white/10 bg-[#09090b] px-2.5 py-1 font-mono text-xs text-zinc-200 tabular-nums"
                >
                  {activeInvoice.invoiceCode}
                </bdi>
                <span
                  className={cn(
                    "inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium",
                    STATUS_BADGE_STYLES[activeInvoice.status] ??
                      STATUS_BADGE_STYLES.EXPIRED
                  )}
                >
                  {copy.history.statuses[
                    activeInvoice.status as keyof typeof copy.history.statuses
                  ] ?? activeInvoice.status}
                </span>
              </div>
            ) : null}
          </div>

          {!activeInvoice ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-[#09090b]/60 p-6 text-center">
              <p className="text-sm font-medium text-zinc-200">
                {copy.settlement.emptyTitle}
              </p>
              <p className="max-w-md text-xs leading-relaxed text-zinc-400">
                {copy.settlement.emptyDescription}
              </p>
            </div>
          ) : (
            <div className="min-w-0 w-full space-y-5">
              <div className="w-full min-w-0 overflow-x-auto rounded-xl border border-white/10 bg-[#09090b] p-3.5">
                <QuixProgress
                  type="step-segments"
                  dir={dir}
                  steps={copy.settlement.steps}
                  current={
                    activeInvoice.status === "CONFIRMED"
                      ? 3
                      : isSimulating
                        ? 2
                        : 1
                  }
                  color={
                    activeInvoice.status === "CONFIRMED"
                      ? "#10b981"
                      : "#38bdf8"
                  }
                  paused={prefersReducedMotion}
                  className="w-full"
                />
              </div>

              <div className="min-w-0 w-full space-y-3 rounded-xl border border-white/10 bg-[#09090b] p-4 text-start">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-white/10 bg-[#121215] p-3">
                    <p className="text-xs text-zinc-400">
                      {copy.settlement.amountLabel}
                    </p>
                    <p className="mt-1">
                      <bdi
                        dir="ltr"
                        className="inline-block font-mono text-base font-semibold text-zinc-50 tabular-nums"
                      >
                        ${activeInvoice.amountUsd} ({activeInvoice.amountUsd}{" "}
                        {activeInvoice.asset})
                      </bdi>
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-[#121215] p-3">
                    <p className="text-xs text-zinc-400">
                      {copy.settlement.networkLabel}
                    </p>
                    <p className="mt-1">
                      <bdi
                        dir="ltr"
                        className="inline-block font-mono text-base font-semibold text-sky-300"
                      >
                        {activeInvoice.asset} · {activeInvoice.network}
                      </bdi>
                    </p>
                  </div>
                </div>

                <div className="min-w-0 w-full space-y-1.5">
                  <p className="text-xs text-zinc-400">
                    {copy.settlement.invoiceCodeLabel}
                  </p>
                  <div className="flex min-w-0 w-full flex-col gap-2 sm:flex-row sm:items-center">
                    <code
                      dir="ltr"
                      className="block w-full max-w-full min-w-0 overflow-x-auto rounded-lg border border-white/10 bg-[#121215] px-3 py-2.5 font-mono text-xs text-zinc-100 select-all sm:flex-1"
                    >
                      {activeInvoice.invoiceCode}
                    </code>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyValue("code", activeInvoice.invoiceCode)
                      }
                      aria-label={copy.settlement.copyCodeAria}
                      className={cn(
                        "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                        copiedField === "code"
                          ? "border-emerald-400/60 bg-emerald-500 text-zinc-950"
                          : "border-white/15 bg-[#121215] text-zinc-200 hover:border-white/30"
                      )}
                    >
                      {copiedField === "code" ? (
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {copiedField === "code"
                          ? copy.settlement.copiedButton
                          : copy.settlement.copyButton}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="min-w-0 w-full space-y-1.5">
                  <p className="text-xs text-zinc-400">
                    {copy.settlement.addressLabel}
                  </p>
                  <div className="flex min-w-0 w-full flex-col gap-2 sm:flex-row sm:items-center">
                    <code
                      dir="ltr"
                      className="block w-full max-w-full min-w-0 overflow-x-auto rounded-lg border border-white/10 bg-[#121215] px-3 py-2.5 font-mono text-xs text-sky-200 select-all sm:flex-1"
                    >
                      {activeInvoice.depositAddress}
                    </code>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyValue(
                          "address",
                          activeInvoice.depositAddress
                        )
                      }
                      aria-label={copy.settlement.copyAddressAria}
                      className={cn(
                        "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                        copiedField === "address"
                          ? "border-emerald-400/60 bg-emerald-500 text-zinc-950"
                          : "border-white/15 bg-[#121215] text-zinc-200 hover:border-white/30"
                      )}
                    >
                      {copiedField === "address" ? (
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {copiedField === "address"
                          ? copy.settlement.copiedButton
                          : copy.settlement.copyButton}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="min-w-0 w-full space-y-1.5">
                  <p className="text-xs text-zinc-400">
                    {copy.settlement.txHashLabel}
                  </p>
                  {activeInvoice.status === "CONFIRMED" && activeInvoice.txHash ? (
                    <div className="flex min-w-0 w-full flex-col gap-2 sm:flex-row sm:items-center">
                      <code
                        dir="ltr"
                        className="block w-full max-w-full min-w-0 overflow-x-auto rounded-lg border border-emerald-500/30 bg-[#121215] px-3 py-2.5 font-mono text-xs text-emerald-200 select-all sm:flex-1"
                      >
                        {activeInvoice.txHash}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyValue("tx", activeInvoice.txHash!)
                        }
                        aria-label={copy.settlement.copyTxAria}
                        className={cn(
                          "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400",
                          copiedField === "tx"
                            ? "border-emerald-400/60 bg-emerald-500 text-zinc-950"
                            : "border-white/15 bg-[#121215] text-zinc-200 hover:border-white/30"
                        )}
                      >
                        {copiedField === "tx" ? (
                          <Check className="size-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {copiedField === "tx"
                            ? copy.settlement.copiedButton
                            : copy.settlement.copyButton}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <p className="rounded-lg border border-white/10 bg-[#121215] px-3 py-2.5 text-xs text-zinc-400">
                      {copy.settlement.txHashMissing}
                    </p>
                  )}
                </div>

                <span role="status" aria-live="polite" className="sr-only">
                  {copiedField ? copy.settlement.copiedAnnouncement : ""}
                </span>
              </div>

              {allowWebhookSimulation && activeInvoice.status === "PENDING" ? (
                <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-start">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-1">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
                        <Terminal className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{copy.settlement.simulatorTitle}</span>
                      </p>
                      <p className="text-xs leading-relaxed text-emerald-100/85">
                        {copy.settlement.simulatorDescription}
                      </p>
                    </div>

                    <div className="inline-flex min-h-11 shrink-0 items-center">
                      <QuixToggle
                        type="arrow-swipe"
                        color="#10b981"
                        size={68}
                        checked={isSimulating}
                        disabled={isSimulating}
                        ariaBusy={isSimulating}
                        paused={prefersReducedMotion}
                        ariaLabel={copy.settlement.simulateToggleAria}
                        onChange={(nextChecked) => {
                          if (nextChecked) {
                            void handleSimulateWebhook(activeInvoice);
                          }
                        }}
                      />
                    </div>
                  </div>

                  {simulateError ? (
                    <p role="alert" className="text-xs font-medium text-rose-300">
                      {simulateError}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          )}
        </section>
      </div>

      <section
        aria-label={copy.history.title}
        className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6"
      >
        <div className="mb-4 flex flex-col gap-1 text-start">
          <h2
            className={cn(
              "text-base font-semibold text-zinc-100",
              locale === "en" && "tracking-tight"
            )}
          >
            {copy.history.title}
          </h2>
          <p className="text-sm text-zinc-400">{copy.history.subtitle}</p>
          <p id={hintId} className="text-xs text-zinc-400 sm:hidden">
            {copy.history.scrollHint}
          </p>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby={captionId}
          aria-describedby={hintId}
          className="min-w-0 w-full overflow-x-auto rounded-xl border border-white/10 bg-[#09090b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
        >
          <table className="w-full min-w-[700px] border-separate border-spacing-0 text-start text-sm lg:min-w-full">
            <caption id={captionId} className="sr-only">
              {copy.history.caption}
            </caption>
            <thead>
              <tr className="text-xs font-medium text-zinc-400">
                <th
                  scope="col"
                  className="sticky top-0 start-0 z-30 border-b border-white/10 bg-[#121215] px-4 py-3 text-start font-medium"
                >
                  {copy.history.colCode}
                </th>
                <th
                  scope="col"
                  className="sticky top-0 z-20 border-b border-white/10 bg-[#121215] px-4 py-3 text-start font-medium"
                >
                  {copy.history.colPlan}
                </th>
                <th
                  scope="col"
                  className="sticky top-0 z-20 border-b border-white/10 bg-[#121215] px-4 py-3 text-start font-medium"
                >
                  {copy.history.colAmount}
                </th>
                <th
                  scope="col"
                  className="sticky top-0 z-20 border-b border-white/10 bg-[#121215] px-4 py-3 text-start font-medium"
                >
                  {copy.history.colAssetNetwork}
                </th>
                <th
                  scope="col"
                  className="sticky top-0 z-20 border-b border-white/10 bg-[#121215] px-4 py-3 text-start font-medium"
                >
                  {copy.history.colStatus}
                </th>
                <th
                  scope="col"
                  className="sticky top-0 z-20 border-b border-white/10 bg-[#121215] px-4 py-3 text-start font-medium"
                >
                  {copy.history.colDate}
                </th>
                <th
                  scope="col"
                  className="sticky top-0 z-20 border-b border-white/10 bg-[#121215] px-4 py-3 text-end font-medium"
                >
                  {copy.history.colAction}
                </th>
              </tr>
            </thead>
            <tbody className="[&>tr:not(:last-child)>*]:border-b [&>tr:not(:last-child)>*]:border-white/10">
              {invoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-sm text-zinc-400"
                  >
                    {copy.history.empty}
                  </td>
                </tr>
              ) : (
                invoices.map((invoice) => {
                  const isActiveRow = activeInvoice?.id === invoice.id;
                  const statusLabel =
                    copy.history.statuses[
                      invoice.status as keyof typeof copy.history.statuses
                    ] ?? invoice.status;
                  const rowPlanName =
                    planNames[invoice.plan as keyof typeof planNames] ??
                    invoice.plan;

                  return (
                    <tr
                      key={invoice.id}
                      className={cn(
                        "group transition-colors hover:bg-white/[0.02]",
                        isActiveRow && "bg-sky-500/[0.07]"
                      )}
                    >
                      <th
                        scope="row"
                        className={cn(
                          "sticky start-0 z-10 px-4 py-3.5 text-start font-normal align-middle transition-colors",
                          isActiveRow
                            ? "bg-[#0d1724]"
                            : "bg-[#09090b] group-hover:bg-[#101014]"
                        )}
                      >
                        <bdi
                          dir="ltr"
                          className="inline-block font-mono text-xs font-semibold text-zinc-100 tabular-nums"
                        >
                          {invoice.invoiceCode}
                        </bdi>
                      </th>
                      <td className="px-4 py-3.5 align-middle">
                        <bdi
                          dir="ltr"
                          className="inline-block font-mono text-xs text-zinc-200"
                        >
                          {rowPlanName}
                        </bdi>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <bdi
                          dir="ltr"
                          className="inline-block font-mono text-xs font-semibold text-zinc-100 tabular-nums"
                        >
                          ${invoice.amountUsd}
                        </bdi>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <bdi
                          dir="ltr"
                          className="inline-block font-mono text-xs text-zinc-300"
                        >
                          {invoice.asset} · {invoice.network}
                        </bdi>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
                            STATUS_BADGE_STYLES[invoice.status] ??
                              STATUS_BADGE_STYLES.EXPIRED
                          )}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-300 align-middle">
                        {formatDashboardDate(locale, invoice.createdAt, "full")}
                      </td>
                      <td className="px-4 py-3.5 text-end align-middle">
                        <button
                          type="button"
                          aria-pressed={isActiveRow}
                          onClick={() => {
                            setActiveInvoiceId(invoice.id);
                            setSimulateError(null);
                          }}
                          className={cn(
                            "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                            isActiveRow
                              ? "border-sky-400/50 bg-sky-500/15 text-sky-200"
                              : "border-white/15 bg-[#121215] text-zinc-200 hover:border-white/30"
                          )}
                        >
                          <Eye className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {isActiveRow
                              ? copy.history.inspectingButton
                              : copy.history.inspectButton}
                          </span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
