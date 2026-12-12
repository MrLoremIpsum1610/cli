import { z } from "zod";

export const BLOG_LOCALES = ["fa", "en"] as const;
export type BlogLocale = (typeof BLOG_LOCALES)[number];

export const CATEGORY_COLORS = ["emerald", "sky", "violet", "amber"] as const;
export type CategoryColor = (typeof CATEGORY_COLORS)[number];

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Normalize unquoted YAML Date objects into UTC YYYY-MM-DD strings. */
export function normalizeYamlDate(value: unknown): unknown {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return value;
    }
    return `${value.getUTCFullYear()}-${pad2(value.getUTCMonth() + 1)}-${pad2(value.getUTCDate())}`;
  }
  if (typeof value === "string") {
    return value.trim();
  }
  return value;
}

function isRealCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

const isoDateSchema = z.preprocess(
  normalizeYamlDate,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format")
    .refine(isRealCalendarDate, "Invalid calendar date")
);

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidCoverPath(value: string): boolean {
  if (value.startsWith("/blog/")) {
    return value.length > "/blog/".length && !value.includes("..");
  }
  if (value.startsWith("https://")) {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }
  return false;
}

export const categoryEntrySchema = z.object({
  id: z.string().trim().min(1),
  label: z.object({
    fa: z.string().trim().min(1),
    en: z.string().trim().min(1),
  }),
  color: z.enum(CATEGORY_COLORS),
});

export const categoriesFileSchema = z.array(categoryEntrySchema).min(1);

export const frontmatterSchema = z.object({
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  date: isoDateSchema,
  category: z.string().trim().min(1),
  tags: z.array(z.string().trim().min(1)).min(1).max(4),
  updated: isoDateSchema.optional(),
  author: z.string().trim().min(1).optional(),
  cover: z
    .string()
    .trim()
    .refine(isValidCoverPath, 'cover must start with "/blog/" or "https://"')
    .optional(),
  featured: z.boolean().optional().default(false),
  draft: z.boolean().optional().default(false),
  sourceName: z.string().trim().min(1).optional(),
  sourceUrl: z
    .string()
    .trim()
    .refine(isHttpUrl, "sourceUrl must be an http or https URL")
    .optional(),
  license: z.string().trim().min(1).optional(),
});

export type BlogCategoryEntry = z.infer<typeof categoryEntrySchema>;
export type BlogFrontmatter = z.infer<typeof frontmatterSchema>;

export interface BlogCategory {
  id: string;
  label: string;
  color: CategoryColor;
}

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPostSummary {
  slug: string;
  locale: BlogLocale;
  title: string;
  summary: string;
  date: string;
  updated?: string;
  category: BlogCategory;
  tags: string[];
  author?: string;
  cover?: string;
  featured: boolean;
  draft: boolean;
  readingTimeMinutes: number;
  sourceName?: string;
  sourceUrl?: string;
  license?: string;
}

export interface BlogPost extends BlogPostSummary {
  content: string;
  headings: BlogHeading[];
  otherLocales: BlogLocale[];
}

export interface AdjacentBlogPosts {
  newer: BlogPostSummary | null;
  older: BlogPostSummary | null;
}

export interface BidiSegment {
  text: string;
  isLtr: boolean;
}

export interface BlogSlugEntry {
  locale: BlogLocale;
  slug: string;
}
