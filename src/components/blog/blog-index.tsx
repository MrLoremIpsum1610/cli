"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { BidiText } from "@/components/blog/bidi-text";
import { getCategoryStyle } from "@/components/blog/category-styles";
import { formatBlogDate, getBlogMessages, normalizeBlogSearchText } from "@/components/blog/messages";
import type { BlogCategory, BlogLocale, BlogPostSummary, CategoryColor } from "@/lib/blog-schema";
import { cn } from "@/lib/utils";

interface BlogIndexProps {
  locale: BlogLocale;
  dir: "rtl" | "ltr";
  posts: BlogPostSummary[];
  categories: BlogCategory[];
}

function TagRow({ tags, locale }: { tags: string[]; locale: BlogLocale }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span key={tag} className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-zinc-300">
          <BidiText text={tag} locale={locale} />
        </span>
      ))}
    </div>
  );
}

function CategoryBadge({ label, color }: { label: string; color: CategoryColor }) {
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium", getCategoryStyle(color).badge)}>
      {label}
    </span>
  );
}

function ReadCue({ label, dir }: { label: string; dir: "rtl" | "ltr" }) {
  const Icon = dir === "rtl" ? ArrowLeft : ArrowRight;
  return (
    <span className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-medium text-emerald-300 transition-colors group-hover:text-emerald-200 motion-reduce:transition-none">
      <span>{label}</span>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
    </span>
  );
}

/** Portable bilingual blog index with category pills, normalized search, and featured layout. */
export function BlogIndex({ locale, dir, posts, categories }: BlogIndexProps) {
  const messages = getBlogMessages(locale);
  const searchId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const numFmt = useMemo(() => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US"), [locale]);

  const normalizedQuery = normalizeBlogSearchText(query);
  const isFiltered = activeCategory !== "all" || normalizedQuery.length > 0;
  const titleCls = locale === "en" ? "leading-tight tracking-tight" : "leading-[1.4]";

  const searchMatched = useMemo(() => {
    if (!normalizedQuery) return posts;
    return posts.filter((p) =>
      normalizeBlogSearchText([p.title, p.summary, p.category.label, p.author ?? "", ...p.tags].join(" ")).includes(normalizedQuery)
    );
  }, [posts, normalizedQuery]);

  const filterPills = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of searchMatched) counts.set(p.category.id, (counts.get(p.category.id) ?? 0) + 1);
    return [
      { id: "all", label: messages.index.allCategories, color: "emerald" as CategoryColor, count: searchMatched.length },
      ...categories.map((c) => ({ id: c.id, label: c.label, color: c.color, count: counts.get(c.id) ?? 0 })),
    ];
  }, [categories, messages.index.allCategories, searchMatched]);

  const filteredPosts = useMemo(
    () => (activeCategory === "all" ? searchMatched : searchMatched.filter((p) => p.category.id === activeCategory)),
    [searchMatched, activeCategory]
  );

  const featuredPost = !isFiltered ? posts.find((p) => p.featured) ?? null : null;
  const gridPosts = featuredPost ? filteredPosts.filter((p) => p.slug !== featuredPost.slug) : filteredPosts;
  const totalShown = (featuredPost ? 1 : 0) + gridPosts.length;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="border-b border-white/10 pb-8">
        <h1 className={cn("text-3xl font-semibold text-zinc-50 sm:text-4xl [text-wrap:balance]", titleCls)}>
          {messages.index.heading}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-300 [text-wrap:pretty]">{messages.index.subtitle}</p>
        {posts.length > 0 ? (
          <div className="mt-7 space-y-4">
            <div className="max-w-md">
              <label htmlFor={searchId} className="mb-2 block text-sm font-medium text-zinc-200">{messages.index.searchLabel}</label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
                <input
                  id={searchId}
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={messages.index.searchPlaceholder}
                  className="min-h-11 w-full rounded-xl border border-white/10 bg-[#121215] py-2.5 ps-10 pe-12 text-sm text-zinc-100 placeholder:text-zinc-400 transition-colors focus:border-emerald-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 motion-reduce:transition-none [&::-webkit-search-cancel-button]:appearance-none"
                />
                {query.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => { setQuery(""); searchInputRef.current?.focus(); }}
                    aria-label={messages.index.clearSearch}
                    className="absolute inset-y-0 end-0 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-e-xl text-zinc-300 transition-colors hover:text-zinc-50 motion-reduce:transition-none"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div role="group" aria-label={messages.index.categoriesAriaLabel} className="flex flex-wrap items-center gap-2">
                {filterPills.map((pill) => {
                  const active = activeCategory === pill.id;
                  const s = getCategoryStyle(pill.color);
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveCategory(pill.id)}
                      className={cn("inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none", active ? s.pillActive : s.pillIdle)}
                    >
                      <span>{pill.label}</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-xs tabular-nums", active ? s.countActive : s.countIdle)}>{numFmt.format(pill.count)}</span>
                    </button>
                  );
                })}
              </div>
              <p aria-live="polite" aria-atomic="true" className="text-sm tabular-nums text-zinc-400">
                {messages.index.showingCount(numFmt.format(totalShown), numFmt.format(posts.length))}
              </p>
            </div>
          </div>
        ) : null}
      </header>

      {posts.length === 0 || totalShown === 0 ? (
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#121215] p-8 text-center">
          <h2 className="text-lg font-semibold text-zinc-100">
            {posts.length === 0 ? messages.index.emptyPublishedTitle : messages.index.emptyFilteredTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
            {posts.length === 0 ? messages.index.emptyPublishedDescription : messages.index.emptyFilteredDescription}
          </p>
          {posts.length > 0 ? (
            <button
              type="button"
              onClick={() => { setActiveCategory("all"); setQuery(""); }}
              className="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-2.5 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-500/25 motion-reduce:transition-none"
            >
              {messages.index.resetFilters}
            </button>
          ) : null}
        </section>
      ) : (
        <>
          {featuredPost ? (
            <Link href={`/${locale}/blog/${featuredPost.slug}`} className={cn("group mt-8 grid min-w-0 grid-cols-1 overflow-hidden rounded-2xl border border-white/10 bg-[#121215] transition-colors motion-reduce:transition-none lg:grid-cols-12", getCategoryStyle(featuredPost.category.color).cardBorderHover)}>
              <div className="flex min-w-0 flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-8">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-medium text-emerald-300">{messages.index.featuredLabel}</span>
                    <CategoryBadge label={featuredPost.category.label} color={featuredPost.category.color} />
                  </div>
                  <h2 className={cn("mt-4 text-2xl font-semibold text-zinc-50 [overflow-wrap:anywhere] transition-colors group-hover:text-emerald-300 sm:text-3xl [text-wrap:balance]", titleCls)}>
                    <BidiText text={featuredPost.title} locale={locale} />
                  </h2>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-300 [overflow-wrap:anywhere] [text-wrap:pretty]">
                    <BidiText text={featuredPost.summary} locale={locale} />
                  </p>
                </div>
                <ReadCue label={messages.index.readArticle} dir={dir} />
              </div>
              <div className="flex min-w-0 flex-col justify-between gap-6 border-t border-white/10 bg-white/[0.02] p-6 sm:p-8 lg:col-span-4 lg:border-t-0 lg:border-s">
                <div className="space-y-2 text-sm text-zinc-300 tabular-nums">
                  <div><time dateTime={featuredPost.date}>{formatBlogDate(featuredPost.date, locale)}</time></div>
                  <div className="text-zinc-400">{messages.index.readingTime(numFmt.format(featuredPost.readingTimeMinutes))}</div>
                  {featuredPost.author ? <div><BidiText text={featuredPost.author} locale={locale} /></div> : null}
                </div>
                <TagRow tags={featuredPost.tags} locale={locale} />
              </div>
            </Link>
          ) : null}

          {gridPosts.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {gridPosts.map((post) => (
                <Link key={post.slug} href={`/${locale}/blog/${post.slug}`} className={cn("group flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-[#121215] p-6 transition-colors motion-reduce:transition-none", getCategoryStyle(post.category.color).cardBorderHover)}>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CategoryBadge label={post.category.label} color={post.category.color} />
                      <span className="text-xs tabular-nums text-zinc-400">
                        <time dateTime={post.date}>{formatBlogDate(post.date, locale)}</time>
                        {" · "}
                        {messages.index.readingTime(numFmt.format(post.readingTimeMinutes))}
                      </span>
                    </div>
                    <h2 className={cn("mt-4 text-xl font-semibold text-zinc-50 [overflow-wrap:anywhere] transition-colors group-hover:text-emerald-300 [text-wrap:balance]", titleCls)}>
                      <BidiText text={post.title} locale={locale} />
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-300 [overflow-wrap:anywhere] [text-wrap:pretty]">
                      <BidiText text={post.summary} locale={locale} />
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <TagRow tags={post.tags} locale={locale} />
                    <ReadCue label={messages.index.readArticle} dir={dir} />
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
