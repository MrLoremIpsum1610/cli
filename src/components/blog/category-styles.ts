import type { CategoryColor } from "@/lib/blog-schema";

export interface CategoryStyleSet {
  dot: string;
  badge: string;
  pillIdle: string;
  pillActive: string;
  countIdle: string;
  countActive: string;
  cardBorderHover: string;
}

const CATEGORY_STYLES: Record<CategoryColor, CategoryStyleSet> = {
  emerald: {
    dot: "bg-emerald-400",
    badge: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
    pillIdle:
      "border-white/10 bg-[#121215] text-zinc-300 hover:border-emerald-400/40 hover:text-zinc-100",
    pillActive: "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
    countIdle: "bg-white/5 text-zinc-300",
    countActive: "bg-emerald-500/25 text-emerald-100",
    cardBorderHover: "hover:border-emerald-400/40",
  },
  sky: {
    dot: "bg-sky-400",
    badge: "border-sky-400/30 bg-sky-500/10 text-sky-300",
    pillIdle:
      "border-white/10 bg-[#121215] text-zinc-300 hover:border-sky-400/40 hover:text-zinc-100",
    pillActive: "border-sky-400/50 bg-sky-500/15 text-sky-200",
    countIdle: "bg-white/5 text-zinc-300",
    countActive: "bg-sky-500/25 text-sky-100",
    cardBorderHover: "hover:border-sky-400/40",
  },
  violet: {
    dot: "bg-violet-400",
    badge: "border-violet-400/30 bg-violet-500/10 text-violet-300",
    pillIdle:
      "border-white/10 bg-[#121215] text-zinc-300 hover:border-violet-400/40 hover:text-zinc-100",
    pillActive: "border-violet-400/50 bg-violet-500/15 text-violet-200",
    countIdle: "bg-white/5 text-zinc-300",
    countActive: "bg-violet-500/25 text-violet-100",
    cardBorderHover: "hover:border-violet-400/40",
  },
  amber: {
    dot: "bg-amber-400",
    badge: "border-amber-400/30 bg-amber-500/10 text-amber-300",
    pillIdle:
      "border-white/10 bg-[#121215] text-zinc-300 hover:border-amber-400/40 hover:text-zinc-100",
    pillActive: "border-amber-400/50 bg-amber-500/15 text-amber-200",
    countIdle: "bg-white/5 text-zinc-300",
    countActive: "bg-amber-500/25 text-amber-100",
    cardBorderHover: "hover:border-amber-400/40",
  },
};

/** Return complete static Tailwind v4 classes for a category color token. */
export function getCategoryStyle(color: CategoryColor): CategoryStyleSet {
  return CATEGORY_STYLES[color];
}
