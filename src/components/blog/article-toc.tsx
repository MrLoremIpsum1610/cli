"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { BidiText } from "@/components/blog/bidi-text";
import type { BlogHeading, BlogLocale } from "@/lib/blog-schema";
import { cn } from "@/lib/utils";

interface ArticleTocProps {
  headings: BlogHeading[];
  locale: BlogLocale;
  title: string;
  ariaLabel: string;
  variant: "mobile" | "desktop";
}

/**
 * Interactive table of contents highlighting the visible section via IntersectionObserver.
 */
export function ArticleToc({
  headings,
  locale,
  title,
  ariaLabel,
  variant,
}: ArticleTocProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleIds = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleIds.add(entry.target.id);
          else visibleIds.delete(entry.target.id);
        }
        if (visibleIds.size > 0) {
          const active = headings.find((h) => visibleIds.has(h.id));
          if (active) setActiveId(active.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  if (variant === "mobile") {
    return (
      <div className="mt-6 lg:hidden">
        <details
          ref={detailsRef}
          className="group rounded-xl border border-white/10 bg-[#121215]"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-zinc-200 [&::-webkit-details-marker]:hidden">
            <span>{title}</span>
            <ChevronDown
              className="size-4 shrink-0 text-zinc-400 transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </summary>
          <nav aria-label={ariaLabel} className="border-t border-white/10 px-3 py-2">
            <ul className="space-y-0.5">
              {headings.map((h) => {
                const isActive = activeId === h.id;
                return (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => {
                        setActiveId(h.id);
                        if (detailsRef.current) detailsRef.current.open = false;
                      }}
                      className={cn(
                        "flex min-h-11 items-center rounded-lg px-2.5 py-2 text-sm leading-snug [overflow-wrap:anywhere] transition-colors motion-reduce:transition-none",
                        h.level === 3 && "ps-6",
                        isActive
                          ? "bg-emerald-500/10 font-medium text-emerald-300"
                          : "text-zinc-300 hover:bg-white/5 hover:text-zinc-100"
                      )}
                    >
                      <span className="min-w-0">
                        <BidiText text={h.text} locale={locale} />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </details>
      </div>
    );
  }

  return (
    <aside className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
      <nav
        aria-label={ariaLabel}
        className="rounded-2xl border border-white/10 bg-[#121215] p-5 text-start"
      >
        <p className="mb-3 text-xs font-semibold text-zinc-300">{title}</p>
        <ul className="space-y-0.5">
          {headings.map((h) => {
            const isActive = activeId === h.id;
            return (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setActiveId(h.id)}
                  className={cn(
                    "flex min-h-11 items-center border-s py-2 text-sm leading-snug [overflow-wrap:anywhere] transition-colors motion-reduce:transition-none",
                    h.level === 3 ? "ps-6" : "ps-3",
                    isActive
                      ? "border-s-2 border-emerald-400 font-medium text-emerald-300"
                      : "border-white/10 text-zinc-400 hover:border-white/30 hover:text-zinc-100"
                  )}
                >
                  <span className="min-w-0">
                    <BidiText text={h.text} locale={locale} />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
