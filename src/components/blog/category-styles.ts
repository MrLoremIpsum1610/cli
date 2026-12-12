import type { CategoryColor } from "@/lib/blog-schema";

export interface CategoryStyleSet {
  dot: string;
}

const CATEGORY_STYLES: Record<CategoryColor, CategoryStyleSet> = {
  emerald: { dot: "bg-emerald-400" },
  sky: { dot: "bg-sky-400" },
  violet: { dot: "bg-violet-400" },
  amber: { dot: "bg-amber-400" },
};

/** Return complete static Tailwind v4 classes for a category color token. */
export function getCategoryStyle(color: CategoryColor): CategoryStyleSet {
  return CATEGORY_STYLES[color];
}
