'use client';

import { useEffect, useRef } from "react";
import type { DetailedHTMLProps, HTMLAttributes } from "react";
import { registerQuixElements } from "./quix-register";

export type QuixProgressType =
  | "timeline"
  | "step-segments"
  | "ring-list"
  | "checklist"
  | "storage-bar"
  | "file-upload"
  | "install"
  | "half-arc";

export type QuixToggleType =
  | "gradient-dot"
  | "arrow-swipe"
  | "label-pill"
  | "gold-rocker"
  | "power-gradient"
  | "carbon"
  | "sky";

export type QuixLoaderType =
  | "dot-grid-percent"
  | "multi-arc-percent"
  | "dot-sparkle";

export interface QuixProgressProps {
  type: QuixProgressType;
  color?: string;
  steps?: string | readonly string[];
  details?: string | readonly string[];
  size?: number;
  current?: number;
  value?: number;
  paused?: boolean;
  speed?: number;
  dir?: "rtl" | "ltr";
  className?: string;
}

export interface QuixToggleProps {
  type: QuixToggleType;
  color?: string;
  labels?: string | readonly string[];
  size?: number;
  checked?: boolean;
  paused?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  ariaBusy?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export interface QuixLoaderProps {
  type: QuixLoaderType;
  size?: number;
  color?: string;
  speed?: number;
  value?: number;
  text?: string;
  paused?: boolean;
  className?: string;
}

interface LPProgressElement extends HTMLElement {}

interface LPToggleElement extends HTMLElement {
  checked: boolean;
  readonly state: number;
  toggle: () => void;
}

interface LPLoaderElement extends HTMLElement {}

type CustomElementAttributes<E extends HTMLElement, P> = DetailedHTMLProps<
  HTMLAttributes<E>,
  E
> &
  P;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "lp-progress": CustomElementAttributes<
        LPProgressElement,
        {
          type: QuixProgressType;
          color?: string;
          steps?: string;
          details?: string;
          size?: number;
          current?: number;
          value?: number;
          paused?: "" | boolean;
          speed?: number;
          dir?: "rtl" | "ltr";
        }
      >;
      "lp-toggle": CustomElementAttributes<
        LPToggleElement,
        {
          type: QuixToggleType;
          color?: string;
          labels?: string;
          size?: number;
          checked?: boolean | "true" | "false";
          state?: number;
          paused?: "" | boolean;
          disabled?: "" | boolean;
          speed?: number;
        }
      >;
      "lp-loader": CustomElementAttributes<
        LPLoaderElement,
        {
          type: QuixLoaderType;
          size?: number;
          color?: string;
          speed?: number;
          value?: number;
          text?: string;
          paused?: "" | boolean;
        }
      >;
    }
  }
}

function serializeList(value?: string | readonly string[]): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "string" ? value : value.join(" | ");
}

export function QuixProgress({
  type,
  color,
  steps,
  details,
  size,
  current,
  value,
  paused,
  speed,
  dir,
  className,
}: QuixProgressProps) {
  const ref = useRef<LPProgressElement>(null);

  useEffect(() => {
    registerQuixElements();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (dir === "rtl" || dir === "ltr") {
      el.setAttribute("dir", dir);
    } else {
      el.removeAttribute("dir");
    }
  }, [dir]);

  useEffect(() => {
    if (className === undefined) {
      ref.current?.removeAttribute("class");
    }
  }, [className]);

  return (
    <lp-progress
      ref={ref}
      type={type}
      color={color}
      steps={serializeList(steps)}
      details={serializeList(details)}
      size={size}
      current={current}
      value={value}
      paused={paused ? "" : undefined}
      speed={speed}
      dir={dir}
      className={className}
    />
  );
}

export function QuixToggle({
  type,
  color,
  labels,
  size,
  checked,
  paused,
  disabled,
  ariaLabel,
  ariaBusy,
  onChange,
  className,
}: QuixToggleProps) {
  const ref = useRef<LPToggleElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const el = ref.current;
    if (el) {
      if (checked === undefined) {
        if (el.hasAttribute("checked")) {
          el.removeAttribute("checked");
        }
      } else {
        const attrValue = checked ? "true" : "false";
        if (el.getAttribute("checked") !== attrValue || el.checked !== checked) {
          el.setAttribute("checked", attrValue);
        }
      }
    }
    registerQuixElements();
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleChange = (event: Event) => {
      const customEvent = event as CustomEvent<{
        checked?: boolean;
        state?: number;
      }>;
      const nextChecked =
        typeof customEvent.detail?.checked === "boolean"
          ? customEvent.detail.checked
          : el.checked;
      onChangeRef.current?.(nextChecked);
    };
    el.addEventListener("change", handleChange);
    return () => {
      el.removeEventListener("change", handleChange);
    };
  }, []);

  useEffect(() => {
    if (className === undefined) {
      ref.current?.removeAttribute("class");
    }
  }, [className]);

  return (
    <lp-toggle
      ref={ref}
      type={type}
      color={color}
      labels={serializeList(labels)}
      size={size}
      paused={paused ? "" : undefined}
      disabled={disabled ? "" : undefined}
      aria-label={ariaLabel}
      aria-disabled={disabled ? "true" : undefined}
      aria-busy={ariaBusy ? "true" : undefined}
      className={className}
    />
  );
}

export function QuixLoader({
  type,
  size,
  color,
  speed,
  value,
  text,
  paused,
  className,
}: QuixLoaderProps) {
  const ref = useRef<LPLoaderElement>(null);

  useEffect(() => {
    registerQuixElements();
  }, []);

  useEffect(() => {
    if (className === undefined) {
      ref.current?.removeAttribute("class");
    }
  }, [className]);

  return (
    <lp-loader
      ref={ref}
      type={type}
      size={size}
      color={color}
      speed={speed}
      value={value}
      text={text}
      paused={paused ? "" : undefined}
      className={className}
    />
  );
}
