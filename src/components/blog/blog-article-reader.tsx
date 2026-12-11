"use client";

import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { BlogHeading, BlogPostSummary } from "@/lib/blog";
import {
  splitBidiRuns,
  type Dictionary,
  type Direction,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface BlogArticleReaderProps {
  locale: Locale;
  dir: Direction;
  copy: Dictionary["blog"];
  post: BlogPostSummary;
  headings: BlogHeading[];
  adjacent: {
    prev: BlogPostSummary | null;
    next: BlogPostSummary | null;
  };
  children: ReactNode;
}

function BidiText({ text, locale }: { text: string; locale: Locale }) {
  if (locale !== "fa") {
    return <>{text}</>;
  }

  const runs = splitBidiRuns(text);
  return (
    <>
      {runs.map((run, index) =>
        run.isLtr ? (
          <bdi
            key={`${index}-${run.value}`}
            dir="ltr"
            className="inline-block tabular-nums"
          >
            {run.value}
          </bdi>
        ) : (
          <Fragment key={index}>{run.value}</Fragment>
        )
      )}
    </>
  );
}

function formatPostDate(isoDate: string, locale: Locale): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

/**
 * Bilingual editorial reader chrome with top scroll progress indicator,
 * synchronized table of contents, and neighboring article navigation.
 */
export function BlogArticleReader({
  locale,
  dir,
  copy,
  post,
  headings,
  adjacent,
  children,
}: BlogArticleReaderProps) {
  const articleRef = useRef<HTMLDivElement>(null);
  const mobileTocRef = useRef<HTMLDetailsElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>(
    headings[0]?.id ?? ""
  );

  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US"),
    [locale]
  );

  useEffect(() => {
    let frameId: number | null = null;

    const updateProgress = () => {
      frameId = null;
      const el = articleRef.current;
      if (!el) return;

      const navbarHeight = 64;
      const rect = el.getBoundingClientRect();
      const scrollableDistance =
        el.offsetHeight - (window.innerHeight - navbarHeight);

      if (scrollableDistance <= 0) {
        setProgress(rect.top <= navbarHeight ? 1 : 0);
        return;
      }

      const raw = (navbarHeight - rect.top) / scrollableDistance;
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScrollOrResize = () => {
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
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [post.slug]);

  useEffect(() => {
    if (headings.length === 0) return;

    const targets = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) return;

    const visibleIds = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        }

        if (visibleIds.size > 0) {
          const current = headings.find((heading) => visibleIds.has(heading.id));
          if (current) {
            setActiveHeadingId(current.id);
          }
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      }
    );

    for (const el of targets) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  function handleMobileTocLinkClick(headingId: string) {
    setActiveHeadingId(headingId);
    if (mobileTocRef.current) {
      mobileTocRef.current.open = false;
    }
  }

  return (
    <>
      {/* Fixed reading progress bar directly beneath sticky 4rem Navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 z-40 h-0.5 bg-white/5"
      >
        <div
          className="h-full w-full bg-emerald-400 motion-safe:transition-transform motion-safe:duration-100 motion-safe:ease-out"
          style={{
            transform: `scaleX(${progress})`,
            transformOrigin: dir === "rtl" ? "right center" : "left center",
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <article className="text-start">
          {/* Article Header */}
          <header className="border-b border-white/10 pb-8">
            <Link
              href={`/${locale}/blog`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg py-1.5 text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/60"
            >
              {dir === "rtl" ? (
                <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{copy.reader.backToIndex}</span>
            </Link>

            <p className="mt-5 text-xs font-medium text-emerald-400 sm:text-sm">
              {copy.categories[post.category]}
            </p>

            <h1
              className={cn(
                "mt-2 max-w-4xl text-2xl font-semibold text-zinc-50 sm:text-4xl [text-wrap:balance]",
                locale === "en" ? "leading-tight tracking-tight" : "leading-[1.35]"
              )}
            >
              <BidiText text={post.title} locale={locale} />
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg [text-wrap:pretty]">
              <BidiText text={post.excerpt} locale={locale} />
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-5 text-xs text-zinc-400 sm:text-sm">
              <span className="tabular-nums">
                <span className="text-zinc-500">
                  {copy.reader.publishedLabel}:{" "}
                </span>
                <time dateTime={post.publishedAt} className="text-zinc-200">
                  {formatPostDate(post.publishedAt, locale)}
                </time>
              </span>

              {post.updatedAt ? (
                <>
                  <span aria-hidden="true" className="text-zinc-700">
                    ·
                  </span>
                  <span className="tabular-nums">
                    <span className="text-zinc-500">
                      {copy.reader.updatedLabel}:{" "}
                    </span>
                    <time dateTime={post.updatedAt} className="text-zinc-200">
                      {formatPostDate(post.updatedAt, locale)}
                    </time>
                  </span>
                </>
              ) : null}

              <span aria-hidden="true" className="text-zinc-700">
                ·
              </span>
              <span className="tabular-nums text-zinc-200">
                {numberFormatter.format(post.readingTimeMinutes)}{" "}
                {copy.readingTimeUnit}
              </span>

              <span aria-hidden="true" className="text-zinc-700">
                ·
              </span>
              <span>
                <span className="text-zinc-200">{post.authorName}</span>
                <span className="text-zinc-500"> ({post.authorRole})</span>
              </span>
            </div>

            {post.tags.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <li
                    key={tag}
                    dir={locale === "fa" ? "ltr" : undefined}
                    className="rounded-md border border-white/10 bg-[#121215] px-2.5 py-1 text-xs text-zinc-300"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          {/* Mobile Collapsible Table of Contents */}
          {headings.length > 0 ? (
            <div className="mt-6 lg:hidden">
              <details
                ref={mobileTocRef}
                className="group rounded-xl border border-white/10 bg-[#121215]"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/60 [&::-webkit-details-marker]:hidden">
                  <span>{copy.reader.tocTitle}</span>
                  <ChevronDown
                    className="size-4 shrink-0 text-zinc-400 transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <nav
                  aria-label={copy.reader.tocAriaLabel}
                  className="border-t border-white/10 px-3 py-2"
                >
                  <ul className="space-y-0.5">
                    {headings.map((heading) => {
                      const isActive = activeHeadingId === heading.id;
                      return (
                        <li key={heading.id}>
                          <a
                            href={`#${heading.id}`}
                            aria-current={isActive ? "location" : undefined}
                            onClick={() => handleMobileTocLinkClick(heading.id)}
                            className={cn(
                              "flex min-h-11 items-center rounded-lg px-2.5 py-1.5 text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/60",
                              heading.level === 3 && "ps-6",
                              isActive
                                ? "bg-emerald-500/10 font-medium text-emerald-300"
                                : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                            )}
                          >
                            <BidiText text={heading.text} locale={locale} />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </details>
            </div>
          ) : null}

          {/* Two-Column Reading Layout */}
          <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-12 lg:items-start">
            <div ref={articleRef} className="min-w-0 max-w-[68ch] lg:col-span-8">
              {children}
            </div>

            {headings.length > 0 ? (
              <aside className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
                <nav
                  aria-label={copy.reader.tocAriaLabel}
                  className="rounded-2xl border border-white/10 bg-[#121215] p-5 text-start"
                >
                  <p className="mb-3 text-xs font-semibold text-zinc-300">
                    {copy.reader.tocTitle}
                  </p>
                  <ul className="space-y-0.5">
                    {headings.map((heading) => {
                      const isActive = activeHeadingId === heading.id;
                      return (
                        <li key={heading.id}>
                          <a
                            href={`#${heading.id}`}
                            aria-current={isActive ? "location" : undefined}
                            onClick={() => setActiveHeadingId(heading.id)}
                            className={cn(
                              "flex min-h-11 items-center border-s py-2 text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/60",
                              heading.level === 3 ? "ps-6" : "ps-3",
                              isActive
                                ? "border-s-2 border-emerald-400 font-medium text-emerald-300"
                                : "border-white/10 text-zinc-400 hover:border-white/30 hover:text-zinc-100"
                            )}
                          >
                            <BidiText text={heading.text} locale={locale} />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </aside>
            ) : null}
          </div>
        </article>

        {/* Adjacent Articles Navigation */}
        {adjacent.prev || adjacent.next ? (
          <nav
            aria-label={copy.reader.adjacentNavAriaLabel}
            className="mt-14 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-2"
          >
            {adjacent.prev ? (
              <Link
                href={`/${locale}/blog/${adjacent.prev.slug}`}
                className="group flex min-h-11 flex-col justify-between gap-2 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start transition-colors hover:border-white/20 hover:bg-[#16161a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/60"
              >
                <span className="text-xs font-medium text-zinc-400">
                  {copy.reader.previousNote}
                </span>
                <span
                  className={cn(
                    "text-base font-medium text-zinc-100 transition-colors group-hover:text-emerald-300 [text-wrap:balance]",
                    locale === "en" && "tracking-tight",
                    locale === "fa" && "leading-snug"
                  )}
                >
                  <BidiText text={adjacent.prev.title} locale={locale} />
                </span>
              </Link>
            ) : null}

            {adjacent.next ? (
              <Link
                href={`/${locale}/blog/${adjacent.next.slug}`}
                className={cn(
                  "group flex min-h-11 flex-col justify-between gap-2 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start transition-colors hover:border-white/20 hover:bg-[#16161a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/60",
                  !adjacent.prev && "sm:col-start-2"
                )}
              >
                <span className="text-xs font-medium text-zinc-400">
                  {copy.reader.nextNote}
                </span>
                <span
                  className={cn(
                    "text-base font-medium text-zinc-100 transition-colors group-hover:text-emerald-300 [text-wrap:balance]",
                    locale === "en" && "tracking-tight",
                    locale === "fa" && "leading-snug"
                  )}
                >
                  <BidiText text={adjacent.next.title} locale={locale} />
                </span>
              </Link>
            ) : null}
          </nav>
        ) : null}
      </div>
    </>
  );
}
