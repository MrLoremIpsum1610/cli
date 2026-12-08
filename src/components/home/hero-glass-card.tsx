"use client";

import { Component, type ReactNode, useEffect, useState } from "react";
import {
  type CaptureFunction,
  GlassCard,
  LiquidGlassContainer,
} from "react-webgl-liquid-glass";
import { QuixLoader } from "@/components/vendor/quix";
import type { Dictionary, Direction } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type HeroGlassCopy = Dictionary["hero"]["glass"];
type TabKey = "audit" | "pipeline";

const captureWithHtml2CanvasPro: CaptureFunction = async (
  element,
  { scale, onclone, ignoreElements },
) => {
  const { default: html2canvas } = await import("html2canvas-pro");
  return html2canvas(element, {
    backgroundColor: null,
    scale,
    useCORS: true,
    allowTaint: false,
    logging: false,
    onclone,
    ignoreElements,
  });
};

const GLASS_CONTAINER_DEFAULTS = {
  capture: captureWithHtml2CanvasPro,
};

interface HeroGlassCardProps {
  dir: Direction;
  copy: HeroGlassCopy;
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class GlassErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function ArchitecturalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        borderRadius: "24px",
        backgroundColor: "#0b0b0f",
        backgroundImage:
          "radial-gradient(circle at 18% 22%, rgba(16, 185, 129, 0.34), transparent 52%), radial-gradient(circle at 86% 78%, rgba(250, 250, 250, 0.16), transparent 48%)",
      }}
    >
      <svg
        width="480"
        height="420"
        viewBox="0 0 480 420"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <pattern
            id="hero-arch-grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="480" height="420" fill="url(#hero-arch-grid)" />
        <circle
          cx="116"
          cy="104"
          r="92"
          stroke="rgba(52, 211, 153, 0.36)"
          strokeWidth="1.25"
        />
        <circle
          cx="374"
          cy="318"
          r="108"
          stroke="rgba(255, 255, 255, 0.18)"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="210"
          x2="480"
          y2="210"
          stroke="rgba(52, 211, 153, 0.22)"
          strokeWidth="1"
        />
        <line
          x1="240"
          y1="0"
          x2="240"
          y2="420"
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

function GlassPreviewContent({
  dir,
  copy,
  activeTab,
  onSelectTab,
  paused,
}: {
  dir: Direction;
  copy: HeroGlassCopy;
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  paused: boolean;
}) {
  const activeSpec = copy.tabs[activeTab];
  const throughputPercent =
    activeTab === "audit" ? copy.throughputPercent : Math.min(94, copy.throughputPercent + 10);

  return (
    <div dir={dir} className="flex min-w-0 flex-col gap-4 text-start">
      <div
        className="flex min-w-0 flex-wrap items-center justify-between gap-2 pb-3"
        style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
            }}
          >
            <QuixLoader
              type="dot-sparkle"
              size={20}
              color="#34d399"
              paused={paused}
            />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="text-xs font-semibold" style={{ color: "#fafafa" }}>
              {copy.windowTitle}
            </span>
            <span className="text-[11px]" style={{ color: "#34d399" }}>
              {copy.engineStatus}
            </span>
          </div>
        </div>

        <div
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full ps-2.5 pe-2.5 py-1 text-xs font-medium tabular-nums"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            color: "#fafafa",
          }}
        >
          <span>{copy.latencyLabel}</span>
          <bdi dir="ltr" className="inline-block font-mono tabular-nums">
            {copy.latencyMetric}
          </bdi>
          <span>:</span>
          <bdi dir="ltr" className="inline-block font-mono tabular-nums">
            {copy.latencyValue}
          </bdi>
        </div>
      </div>

      <div
        role="tablist"
        aria-label={copy.windowTitle}
        className="grid grid-cols-2 gap-1.5 rounded-xl p-1"
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.65)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        {(["audit", "pipeline"] as const).map((tabKey) => {
          const isSelected = activeTab === tabKey;
          return (
            <button
              key={tabKey}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectTab(tabKey)}
              className={cn(
                "min-h-11 cursor-pointer rounded-lg ps-3 pe-3 py-2 text-xs transition-colors",
                isSelected ? "font-semibold" : "font-medium"
              )}
              style={
                isSelected
                  ? {
                      backgroundColor: "#fafafa",
                      color: "#09090b",
                    }
                  : {
                      backgroundColor: "transparent",
                      color: "#a1a1aa",
                    }
              }
            >
              {copy.tabs[tabKey].label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className="flex min-w-0 flex-col gap-3 rounded-xl p-3 sm:p-3.5"
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.72)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium" style={{ color: "#a1a1aa" }}>
            {activeSpec.promptLabel}
          </span>
          <span
            className="text-[11px] font-medium tabular-nums"
            style={{ color: "#a1a1aa" }}
          >
            {activeSpec.metaParts.map((part, idx) =>
              part.dir === "ltr" ? (
                <bdi
                  key={idx}
                  dir="ltr"
                  className={cn(
                    "inline-block tabular-nums",
                    part.mono && "font-mono"
                  )}
                >
                  {part.text}
                </bdi>
              ) : (
                part.text
              )
            )}
          </span>
        </div>

        <p
          className="rounded-lg p-2.5 text-xs leading-relaxed text-start break-words"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            color: "#e4e4e7",
          }}
        >
          {activeSpec.promptParts.map((part, idx) =>
            part.mono ? (
              <code
                key={idx}
                dir="ltr"
                className="inline-block max-w-full break-all rounded bg-white/10 ps-1.5 pe-1.5 py-0.5 font-mono text-[11px] text-emerald-200"
              >
                {part.text}
              </code>
            ) : (
              part.text
            )
          )}
        </p>

        <p className="text-xs font-medium" style={{ color: "#34d399" }}>
          {activeSpec.status}
        </p>
      </div>

      <div
        className="flex min-w-0 flex-col gap-2 rounded-xl p-3"
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.58)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span style={{ color: "#a1a1aa" }}>{copy.throughputLabel}</span>
          <bdi
            dir="ltr"
            className="inline-block font-mono font-medium tabular-nums"
            style={{ color: "#fafafa" }}
          >
            {copy.throughputValue}
          </bdi>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
          role="progressbar"
          aria-valuenow={throughputPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={copy.throughputLabel}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${throughputPercent}%`,
              backgroundImage: "linear-gradient(90deg, #10b981, #34d399)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function HeroGlassCard({ dir, copy }: HeroGlassCardProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("audit");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  const previewNode = (
    <GlassPreviewContent
      dir={dir}
      copy={copy}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      paused={prefersReducedMotion}
    />
  );

  const fallbackPanel = (
    <div
      className="relative rounded-[22px] p-4 backdrop-blur-xl sm:p-5"
      style={{
        backgroundColor: "rgba(18, 18, 21, 0.82)",
        border: "1px solid rgba(255, 255, 255, 0.14)",
        boxShadow:
          "inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 20px 50px rgba(0, 0, 0, 0.5)",
      }}
    >
      {previewNode}
    </div>
  );

  return (
    <div className="relative min-w-0 w-full">
      <LiquidGlassContainer
        defaults={GLASS_CONTAINER_DEFAULTS}
        className="relative overflow-hidden p-3 sm:p-5"
        style={{
          borderRadius: "24px",
          backgroundColor: "#0b0b0f",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <ArchitecturalBackdrop />
        <GlassErrorBoundary fallback={fallbackPanel}>
          <GlassCard
            capture={captureWithHtml2CanvasPro}
            radius={28}
            blur={38}
            distortion={28}
            zoom={22}
            chromaticAberration={22}
            frost={6}
            light={32}
            edgeGlow={42}
            edgeWidth={24}
            tint={82}
            alpha={96}
            maxDpr={1.25}
            targetFps={30}
            contentClassName="min-w-0 sm:p-2"
            style={{
              padding: 12,
              color: "#fafafa",
              width: "100%",
            }}
            fallbackStyle={{
              background: "rgba(18, 18, 21, 0.8)",
              boxShadow:
                "inset 0 0 0 1px rgba(255, 255, 255, 0.16), inset 0 1px 12px rgba(255, 255, 255, 0.08)",
            }}
          >
            {previewNode}
          </GlassCard>
        </GlassErrorBoundary>
      </LiquidGlassContainer>
    </div>
  );
}
