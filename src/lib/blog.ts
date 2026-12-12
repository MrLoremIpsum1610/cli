import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { extractMarkdownHeadings, segmentBidiText } from "./blog-bidi";
import {
  BLOG_LOCALES,
  categoriesFileSchema,
  frontmatterSchema,
  type AdjacentBlogPosts,
  type BlogCategory,
  type BlogCategoryEntry,
  type BlogLocale,
  type BlogPost,
  type BlogPostSummary,
  type BlogSlugEntry,
} from "./blog-schema";

export * from "./blog-schema";
export { extractMarkdownHeadings, segmentBidiText };

const BLOG_ROOT = path.join(process.cwd(), "content", "blog");

function isProductionEnv(): boolean {
  return process.env.NODE_ENV === "production";
}

function isSafeSlug(slug: string): boolean {
  return (
    slug.length > 0 &&
    !slug.startsWith("_") &&
    !slug.includes("/") &&
    !slug.includes("\\") &&
    !slug.includes("..")
  );
}

function readCategoryEntries(): BlogCategoryEntry[] {
  const filePath = path.join(BLOG_ROOT, "categories.json");
  const raw = fs.readFileSync(filePath, "utf8");
  return categoriesFileSchema.parse(JSON.parse(raw));
}

function localizeCategory(entry: BlogCategoryEntry, locale: BlogLocale): BlogCategory {
  return {
    id: entry.id,
    label: entry.label[locale],
    color: entry.color,
  };
}

function computeReadingTime(markdownBody: string): number {
  const words = markdownBody.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function readPostFile(
  slug: string,
  locale: BlogLocale,
  categoriesById: Map<string, BlogCategoryEntry>
): { summary: BlogPostSummary; content: string } | null {
  if (!isSafeSlug(slug)) return null;

  const filePath = path.join(BLOG_ROOT, slug, `${locale}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  const fm = frontmatterSchema.parse(parsed.data);

  if (fm.draft && isProductionEnv()) {
    return null;
  }

  const categoryEntry = categoriesById.get(fm.category);
  if (!categoryEntry) {
    throw new Error(
      `Unknown blog category "${fm.category}" in content/blog/${slug}/${locale}.md`
    );
  }

  return {
    summary: {
      slug,
      locale,
      title: fm.title,
      summary: fm.summary,
      date: fm.date,
      updated: fm.updated,
      category: localizeCategory(categoryEntry, locale),
      tags: fm.tags,
      author: fm.author,
      cover: fm.cover,
      featured: fm.featured,
      draft: fm.draft,
      readingTimeMinutes: computeReadingTime(parsed.content),
      sourceName: fm.sourceName,
      sourceUrl: fm.sourceUrl,
      license: fm.license,
    },
    content: parsed.content,
  };
}

function listArticleSlugs(): string[] {
  if (!fs.existsSync(BLOG_ROOT)) return [];
  return fs
    .readdirSync(BLOG_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && isSafeSlug(entry.name))
    .map((entry) => entry.name);
}

/** Return all localized categories from content/blog/categories.json. */
export function getCategories(locale: BlogLocale): BlogCategory[] {
  return readCategoryEntries().map((entry) => localizeCategory(entry, locale));
}

/** Return published (and in dev, draft) blog post summaries sorted newest first. */
export function getBlogPosts(locale: BlogLocale): BlogPostSummary[] {
  const categoriesById = new Map(readCategoryEntries().map((c) => [c.id, c]));
  const posts: BlogPostSummary[] = [];

  for (const slug of listArticleSlugs()) {
    const loaded = readPostFile(slug, locale, categoriesById);
    if (loaded) {
      posts.push(loaded.summary);
    }
  }

  return posts.sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    return dateDiff !== 0 ? dateDiff : a.slug.localeCompare(b.slug);
  });
}

/** Load a single blog post with parsed headings and available alternate locales. */
export function getBlogPostBySlug(locale: BlogLocale, slug: string): BlogPost | null {
  const categoriesById = new Map(readCategoryEntries().map((c) => [c.id, c]));
  const loaded = readPostFile(slug, locale, categoriesById);
  if (!loaded) return null;

  const otherLocales = BLOG_LOCALES.filter((other) => {
    if (other === locale) return false;
    return readPostFile(slug, other, categoriesById) !== null;
  });

  return {
    ...loaded.summary,
    content: loaded.content,
    headings: extractMarkdownHeadings(loaded.content),
    otherLocales,
  };
}

/** Return newer and older neighboring posts relative to the given slug. */
export function getAdjacentPosts(
  locale: BlogLocale,
  slug: string
): AdjacentBlogPosts {
  const posts = getBlogPosts(locale);
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) {
    return { newer: null, older: null };
  }

  return {
    newer: index > 0 ? posts[index - 1] : null,
    older: index < posts.length - 1 ? posts[index + 1] : null,
  };
}

/** Return all accessible (locale, slug) pairs, excluding production drafts. */
export function getAllBlogSlugs(): BlogSlugEntry[] {
  const categoriesById = new Map(readCategoryEntries().map((c) => [c.id, c]));
  const entries: BlogSlugEntry[] = [];

  for (const slug of listArticleSlugs()) {
    for (const locale of BLOG_LOCALES) {
      if (readPostFile(slug, locale, categoriesById)) {
        entries.push({ locale, slug });
      }
    }
  }

  return entries;
}
