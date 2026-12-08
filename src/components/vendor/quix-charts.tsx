'use client';

import { useEffect, useMemo, useRef } from "react";
import type { DetailedHTMLProps, HTMLAttributes } from "react";
import {
  registerQuixCharts,
  type QuixChartData,
  type QuixChartSeries,
  type QuixChartSlice,
  type QuixChartType,
} from "./quix-charts-register";

export type {
  QuixChartData,
  QuixChartSeries,
  QuixChartSlice,
  QuixChartType,
};

export interface QuixChartProps {
  type: QuixChartType;
  color?: string;
  size?: number;
  speed?: number;
  paused?: boolean;
  data?: QuixChartData;
  className?: string;
}

interface LPChartElement extends HTMLElement {}

type CustomElementAttributes<E extends HTMLElement, P> = DetailedHTMLProps<
  HTMLAttributes<E>,
  E
> &
  P;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "lp-chart": CustomElementAttributes<
        LPChartElement,
        {
          type: QuixChartType;
          color?: string;
          size?: number;
          speed?: number;
          paused?: "" | boolean;
          data?: string;
        }
      >;
    }
  }
}

export function QuixChart({
  type,
  color,
  size,
  speed,
  paused,
  data,
  className,
}: QuixChartProps) {
  const ref = useRef<LPChartElement>(null);

  const serializedData = useMemo(
    () => (data ? JSON.stringify(data) : undefined),
    [data]
  );

  useEffect(() => {
    registerQuixCharts();
  }, []);

  useEffect(() => {
    if (className === undefined) {
      ref.current?.removeAttribute("class");
    }
  }, [className]);

  return (
    <lp-chart
      ref={ref}
      type={type}
      color={color}
      size={size}
      speed={speed}
      paused={paused ? "" : undefined}
      data={serializedData}
      className={className}
    />
  );
}
