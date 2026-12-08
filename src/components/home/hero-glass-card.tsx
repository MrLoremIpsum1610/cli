"use client";

import { Component, type ReactNode, useState } from "react";
import { GlassCard, LiquidGlassContainer } from "react-webgl-liquid-glass";
import { QuixLoader } from "@/components/vendor/quix";
import type { Dictionary, Direction } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type HeroGlassCopy = Dictionary["hero"]["glass"];
type TabKey = "audit" | "pipeline";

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
}: {
  dir: Direction;
  copy: HeroGlassCopy;
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}) {
  const activeSpec = copy.tabs[activeTab];
  const throughputPercent =
    activeTab === "audit" ? copy.throughputPercent : Math.min(94, copy.throughputPercent + 10);

  return (
    <div dir={dir} className="flex flex-col gap-4 text-start">
      <div
        className="flex flex-wrap items-center justify-between gap-3 pb-3"
        style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
            }}
          >
            <QuixLoader type="dot-sparkle" size={20} color="#34d399" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold" style={{ color: "#fafafa" }}>
              {copy.windowTitle}
            </span>
            <span className="text-[11px]" style={{ color: "#34d399" }}>
              {copy.engineStatus}
            </span>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1.5 rounded-full ps-2.5 pe-2.5 py-1 text-xs font-medium tabular-nums"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            color: "#fafafa",
          }}
        >
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: "#34d399" }}
            aria-hidden="true"
          />
          <span>{copy.latencyLabel}:</span>
          <span dir="ltr">{copy.latencyValue}</span>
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
                "min-h-9 rounded-lg ps-3 pe-3 py-1.5 text-xs font-medium transition-colors",
                isSelected ? "font-semibold" : ""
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
        className="flex flex-col gap-3 rounded-xl p-3.5"
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.72)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "text-[11px] font-medium",
              dir === "ltr" && "uppercase tracking-wider"
            )}
            style={{ color: "#a1a1aa" }}
          >
            {activeSpec.promptLabel}
          </span>
          <span
            dir="ltr"
            className="text-[11px] font-medium tabular-nums"
            style={{ color: "#a1a1aa" }}
          >
            {activeSpec.meta}
          </span>
        </div>

        <p
          className="rounded-lg p-2.5 font-mono text-xs leading-relaxed"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            color: "#e4e4e7",
          }}
        >
          {activeSpec.prompt}
        </p>

        <div className="flex items-center gap-2 text-xs font-medium" style={{ color: "#34d399" }}>
          <span
            className="size-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: "#34d399" }}
            aria-hidden="true"
          />
          <span>{activeSpec.status}</span>
        </div>
      </div>

      <div
        className="flex flex-col gap-2 rounded-xl p-3"
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.58)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <span style={{ color: "#a1a1aa" }}>{copy.throughputLabel}</span>
          <span
            dir="ltr"
            className="font-mono font-medium tabular-nums"
            style={{ color: "#fafafa" }}
          >
            {copy.throughputValue}
          </span>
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

  const previewNode = (
    <GlassPreviewContent
      dir={dir}
      copy={copy}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    />
  );

  const fallbackPanel = (
    <div
      className="relative rounded-[22px] p-5 backdrop-blur-xl"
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
    <div className="relative w-full">
      <LiquidGlassContainer
        className="relative overflow-hidden p-4 sm:p-6"
        style={{
          borderRadius: "24px",
          backgroundColor: "#0b0b0f",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <ArchitecturalBackdrop />
        <GlassErrorBoundary fallback={fallbackPanel}>
          <GlassCard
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
            style={{
              padding: 20,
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
