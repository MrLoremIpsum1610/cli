"use client";

import { useMemo, useState } from "react";
import { BlogCard } from "@/components/blog/blog-card";
import { BlogSidebar } from "@/components/blog/blog-sidebar";
import {
  getBlogMessages,
  normalizeBlogSearchText,
  type BlogSortOption,
} from "@/components/blog/messages";
import type { BlogCategory, BlogLocale, BlogPostSummary } from "@/lib/blog-schema";
import { cn } from "@/lib/utils";

interface BlogIndexProps {
  locale: BlogLocale;
  posts: BlogPostSummary[];
  categories: BlogCategory[];
}

function sortPosts(posts: BlogPostSummary[], sortBy: BlogSortOption): BlogPostSummary[] {
  return [...posts].sort((a, b) => {
    if (sortBy === "newest") {
      const pinDiff = Number(b.featured) - Number(a.featured);
      if (pinDiff !== 0) return pinDiff;
      const dateDiff = b.date.localeCompare(a.date);
      return dateDiff !== 0 ? dateDiff : a.slug.localeCompare(b.slug);
    }
    if (sortBy === "oldest") {
      const dateDiff = a.date.localeCompare(b.date);
      return dateDiff !== 0 ? dateDiff : a.slug.localeCompare(b.slug);
    }
    const readDiff = a.readingTimeMinutes - b.readingTimeMinutes;
    if (readDiff !== 0) return readDiff;
    const dateDiff = b.date.localeCompare(a.date);
    return dateDiff !== 0 ? dateDiff : a.slug.localeCompare(b.slug);
  });
}

/** Editorial bilingual blog catalog with sticky filter/sort sidebar and thumbnail cards. */
export function BlogIndex({ locale, posts, categories }: BlogIndexProps) {
  const messages = getBlogMessages(locale);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<BlogSortOption>("newest");
  const numFmt = useMemo(
    () => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US"),
    [locale]
  );

  const normalizedQuery = normalizeBlogSearchText(query);
  const isFiltered = selectedCategories.length > 0 || normalizedQuery.length > 0;

  const searchMatched = useMemo(() => {
    if (!normalizedQuery) return posts;
    return posts.filter((p) =>
      normalizeBlogSearchText(
        [p.title, p.summary, p.category.label, p.author ?? "", ...p.tags].join(" ")
      ).includes(normalizedQuery)
    );
  }, [posts, normalizedQuery]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of searchMatched) {
      counts.set(p.category.id, (counts.get(p.category.id) ?? 0) + 1);
    }
    return counts;
  }, [searchMatched]);

  const visiblePosts = useMemo(() => {
    const filtered =
      selectedCategories.length === 0
        ? searchMatched
        : searchMatched.filter((p) => selectedCategories.includes(p.category.id));
    return sortPosts(filtered, sortBy);
  }, [searchMatched, selectedCategories, sortBy]);

  function handleToggleCategory(categoryId: string) {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  }

  function handleResetAll() {
    setSelectedCategories([]);
    setQuery("");
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16 lg:px-8">
      <header className="border-b border-white/10 pb-8">
        <h1
          className={cn(
            "text-3xl font-semibold text-zinc-50 sm:text-4xl [text-wrap:balance]",
            locale === "en" ? "leading-tight tracking-tight" : "leading-[1.35]"
          )}
        >
          {messages.index.heading}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-300 [text-wrap:pretty]">
          {messages.index.subtitle}
        </p>
      </header>

      {posts.length === 0 ? (
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#121215] p-8 text-center">
          <h2 className="text-lg font-semibold text-zinc-100">
            {messages.index.emptyPublishedTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
            {messages.index.emptyPublishedDescription}
          </p>
        </section>
      ) : (
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <BlogSidebar
            messages={messages}
            categories={categories}
            categoryCounts={categoryCounts}
            selectedCategories={selectedCategories}
            onToggleCategory={handleToggleCategory}
            onClearCategories={() => setSelectedCategories([])}
            query={query}
            onQueryChange={setQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            formatNumber={(value) => numFmt.format(value)}
          />

          <div className="min-w-0 lg:col-span-9">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p
                aria-live="polite"
                aria-atomic="true"
                className="text-sm tabular-nums text-zinc-400"
              >
                {messages.index.showingCount(
                  numFmt.format(visiblePosts.length),
                  numFmt.format(posts.length)
                )}
              </p>
              {isFiltered ? (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-white/10 bg-[#121215] px-4 py-2 text-xs font-medium text-emerald-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-200 motion-reduce:transition-none"
                >
                  {messages.index.clearAllFilters}
                </button>
              ) : null}
            </div>

            {visiblePosts.length === 0 ? (
              <section className="rounded-2xl border border-white/10 bg-[#121215] p-8 text-center">
                <h2 className="text-lg font-semibold text-zinc-100">
                  {messages.index.emptyFilteredTitle}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
                  {messages.index.emptyFilteredDescription}
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-2.5 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-500/25 motion-reduce:transition-none"
                >
                  {messages.index.resetFilters}
                </button>
              </section>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visiblePosts.map((post, idx) => (
                  <BlogCard
                    key={post.slug}
                    post={post}
                    locale={locale}
                    messages={messages}
                    formattedMinutes={numFmt.format(post.readingTimeMinutes)}
                    showFeaturedPin={post.featured && sortBy === "newest"}
                    priority={idx < 2}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
