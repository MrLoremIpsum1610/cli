"use client";

import { useEffect, useState } from "react";

interface ReadingProgressProps {
  targetId: string;
  dir: "rtl" | "ltr";
}

/** Thin scroll-progress indicator fixed below the site header, honoring reduced motion. */
export function ReadingProgress({ targetId, dir }: ReadingProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frameId: number | null = null;
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateProgress = () => {
      frameId = null;
      const target = document.getElementById(targetId);
      if (!target) return;

      const navbarHeight = 64;
      const rect = target.getBoundingClientRect();
      const scrollable = target.offsetHeight - (window.innerHeight - navbarHeight);

      if (scrollable <= 0) {
        setProgress(rect.top <= navbarHeight ? 1 : 0);
        return;
      }

      const raw = (navbarHeight - rect.top) / scrollable;
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScrollOrResize = () => {
      if (reducedMotionQuery.matches) {
        updateProgress();
        return;
      }
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [targetId]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 z-40 h-0.5 bg-white/5"
    >
      <div
        className="h-full w-full bg-emerald-400 motion-safe:transition-transform motion-safe:duration-100 motion-safe:ease-out motion-reduce:transition-none"
        style={{
          transform: `scaleX(${progress})`,
          transformOrigin: dir === "rtl" ? "right center" : "left center",
        }}
      />
    </div>
  );
}
