"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { Check, Search, X } from "lucide-react";
import { getCategoryStyle } from "@/components/blog/category-styles";
import type { BlogMessages, BlogSortOption } from "@/components/blog/messages";
import type { BlogCategory } from "@/lib/blog-schema";
import { cn } from "@/lib/utils";

interface BlogSidebarProps {
  messages: BlogMessages;
  categories: BlogCategory[];
  categoryCounts: Map<string, number>;
  selectedCategories: string[];
  onToggleCategory: (categoryId: string) => void;
  onClearCategories: () => void;
  query: string;
  onQueryChange: (value: string) => void;
  sortBy: BlogSortOption;
  onSortChange: (sort: BlogSortOption) => void;
  formatNumber: (value: number) => string;
}

const SORT_OPTIONS: BlogSortOption[] = ["newest", "oldest", "shortest"];

/** Cohesive sticky filter and sort panel (right in RTL, left in LTR). */
export function BlogSidebar({
  messages,
  categories,
  categoryCounts,
  selectedCategories,
  onToggleCategory,
  onClearCategories,
  query,
  onQueryChange,
  sortBy,
  onSortChange,
  formatNumber,
}: BlogSidebarProps) {
  const searchId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sortRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const visibleCategories = categories.filter(
    (cat) => (categoryCounts.get(cat.id) ?? 0) > 0 || selectedCategories.includes(cat.id)
  );
  const totalCount = Array.from(categoryCounts.values()).reduce((sum, n) => sum + n, 0);
  const isAllSelected = selectedCategories.length === 0;

  function handleSortKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const isNext = event.key === "ArrowDown" || event.key === "ArrowRight";
    const isPrev = event.key === "ArrowUp" || event.key === "ArrowLeft";
    if (!isNext && !isPrev) return;
    event.preventDefault();
    const delta = isNext ? 1 : -1;
    const nextIdx = (index + delta + SORT_OPTIONS.length) % SORT_OPTIONS.length;
    onSortChange(SORT_OPTIONS[nextIdx]);
    sortRefs.current[nextIdx]?.focus();
  }

  return (
    <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-3">
      <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#121215]">
        <div className="p-4">
          <label htmlFor={searchId} className="mb-2.5 block text-sm font-medium text-zinc-200">
            {messages.index.searchLabel}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              id={searchId}
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={messages.index.searchPlaceholder}
              className="min-h-11 w-full rounded-xl border border-white/10 bg-[#0d0d10] py-2.5 ps-10 pe-11 text-sm text-zinc-100 placeholder:text-zinc-400 transition-colors focus:border-emerald-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 motion-reduce:transition-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onQueryChange("");
                  searchInputRef.current?.focus();
                }}
                aria-label={messages.index.clearSearch}
                className="absolute inset-y-0 end-0 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-e-xl text-zinc-300 transition-colors hover:text-zinc-50 motion-reduce:transition-none"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div role="group" aria-labelledby={`${searchId}-cat-heading`} className="p-4">
          <h2 id={`${searchId}-cat-heading`} className="mb-2.5 text-sm font-medium text-zinc-200">
            {messages.index.categoriesHeading}
          </h2>
          <div className="space-y-1">
            <button
              type="button"
              aria-pressed={isAllSelected}
              onClick={onClearCategories}
              className={cn(
                "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm transition-colors motion-reduce:transition-none",
                isAllSelected
                  ? "bg-emerald-500/12 text-zinc-50 ring-1 ring-inset ring-emerald-500/35"
                  : "text-zinc-300 hover:bg-white/[0.04] hover:text-zinc-100"
              )}
            >
              <span className="truncate">{messages.index.allArticles}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs tabular-nums text-zinc-400">
                  {formatNumber(totalCount)}
                </span>
                {isAllSelected ? <Check className="size-3.5 text-emerald-300" aria-hidden="true" /> : null}
              </span>
            </button>

            {visibleCategories.map((cat) => {
              const active = selectedCategories.includes(cat.id);
              const count = categoryCounts.get(cat.id) ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleCategory(cat.id)}
                  className={cn(
                    "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm transition-colors motion-reduce:transition-none",
                    active
                      ? "bg-emerald-500/12 text-zinc-50 ring-1 ring-inset ring-emerald-500/35"
                      : "text-zinc-300 hover:bg-white/[0.04] hover:text-zinc-100"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={cn("size-1.5 shrink-0 rounded-full", getCategoryStyle(cat.color).dot)}
                    />
                    <span className="truncate">{cat.label}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs tabular-nums text-zinc-400">
                      {formatNumber(count)}
                    </span>
                    {active ? <Check className="size-3.5 text-emerald-300" aria-hidden="true" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div role="radiogroup" aria-labelledby={`${searchId}-sort-heading`} className="p-4">
          <h2 id={`${searchId}-sort-heading`} className="mb-2.5 text-sm font-medium text-zinc-200">
            {messages.index.sortHeading}
          </h2>
          <div className="space-y-1">
            {SORT_OPTIONS.map((option, idx) => {
              const active = sortBy === option;
              return (
                <button
                  key={option}
                  ref={(el) => {
                    sortRefs.current[idx] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => onSortChange(option)}
                  onKeyDown={(e) => handleSortKeyDown(e, idx)}
                  className={cn(
                    "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm transition-colors motion-reduce:transition-none",
                    active
                      ? "bg-white/[0.07] text-zinc-50 ring-1 ring-inset ring-white/15"
                      : "text-zinc-300 hover:bg-white/[0.04] hover:text-zinc-100"
                  )}
                >
                  <span>{messages.index.sortOptions[option]}</span>
                  {active ? <Check className="size-3.5 shrink-0 text-emerald-300" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
