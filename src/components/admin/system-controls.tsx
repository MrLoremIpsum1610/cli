"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { QuixToggle } from "@/components/vendor/quix";
import type { AdminFlagState } from "@/lib/admin-metrics";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";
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

interface SystemControlsProps {
  locale: Locale;
  copy: Dictionary["admin"]["controls"];
  flags: AdminFlagState[];
}

function formatUtcTimestamp(locale: Locale, iso: string): string {
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(iso));
}

export function SystemControls({ locale, copy, flags }: SystemControlsProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminFlagState[]>(flags);
  const [pendingKeys, setPendingKeys] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    setItems(flags);
  }, [flags]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  const handleToggle = async (flagKey: string, nextEnabled: boolean) => {
    if (pendingKeys[flagKey]) return;

    const snapshot = items;
    setPendingKeys((prev) => ({ ...prev, [flagKey]: true }));
    setItems((prev) =>
      prev.map((item) =>
        item.key === flagKey
          ? { ...item, enabled: nextEnabled, updatedAt: new Date().toISOString() }
          : item
      )
    );

    try {
      const response = await fetch("/api/admin/flags", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: flagKey, enabled: nextEnabled }),
      });

      if (!response.ok) {
        setItems(snapshot);
        toast.error(copy.flagError);
        return;
      }

      const payload = (await response.json()) as { flags?: AdminFlagState[] };
      if (Array.isArray(payload.flags)) {
        setItems(payload.flags);
      }
      toast.success(copy.flagUpdated);
      router.refresh();
    } catch {
      setItems(snapshot);
      toast.error(copy.flagError);
    } finally {
      setPendingKeys((prev) => ({ ...prev, [flagKey]: false }));
    }
  };

  const resolveMeta = (key: string) => {
    if (key === "crypto_webhooks_enabled") {
      return copy.flagsMeta.crypto_webhooks_enabled;
    }
    if (key === "edge_autoscaling") {
      return copy.flagsMeta.edge_autoscaling;
    }
    return {
      title: key,
      description: "",
    };
  };

  return (
    <section
      aria-label={copy.title}
      className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6"
    >
      <div className="mb-4 text-start">
        <h2 className="text-base font-semibold tracking-tight text-zinc-100">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-zinc-400">{copy.subtitle}</p>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-zinc-400">{copy.empty}</p>
      ) : (
        <div className="space-y-3">
          {items.map((flag) => {
            const meta = resolveMeta(flag.key);
            const isSaving = Boolean(pendingKeys[flag.key]);

            return (
              <div
                key={flag.key}
                aria-busy={isSaving}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#09090b] p-4"
              >
                <div className="min-w-0 space-y-1 text-start">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium text-zinc-100">
                      {renderBidi(meta.title)}
                    </h3>
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-xs font-medium",
                        flag.enabled
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-white/10 bg-zinc-900 text-zinc-400"
                      )}
                    >
                      {flag.enabled ? copy.activeState : copy.pausedState}
                    </span>
                  </div>
                  {meta.description ? (
                    <p className="text-xs leading-relaxed text-zinc-400">
                      {renderBidi(meta.description)}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <bdi dir="ltr" className="inline-block font-mono tabular-nums">
                      {flag.key}
                    </bdi>
                    <span aria-hidden="true">·</span>
                    <span>
                      {copy.updatedPrefix}{" "}
                      <bdi dir="auto" className="inline-block tabular-nums">
                        {formatUtcTimestamp(locale, flag.updatedAt)}
                      </bdi>
                    </span>
                  </div>
                </div>

                <div
                  className={cn(
                    "inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#121215] px-2",
                    isSaving && "pointer-events-none opacity-65"
                  )}
                >
                  <QuixToggle
                    type="carbon"
                    size={62}
                    color="#10b981"
                    labels={[copy.offLabel, copy.onLabel]}
                    checked={flag.enabled}
                    paused={prefersReducedMotion}
                    disabled={isSaving}
                    ariaLabel={meta.title}
                    ariaBusy={isSaving}
                    onChange={(nextChecked) => {
                      void handleToggle(flag.key, nextChecked);
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
