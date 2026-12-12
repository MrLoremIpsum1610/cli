import type { BlogLocale } from "@/lib/blog-schema";

export type BlogSortOption = "newest" | "oldest" | "shortest";

export interface BlogMessages {
  meta: {
    title: string;
    description: string;
  };
  index: {
    heading: string;
    subtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    clearSearch: string;
    allArticles: string;
    categoriesHeading: string;
    clearCategories: string;
    sortHeading: string;
    sortOptions: Record<BlogSortOption, string>;
    clearAllFilters: string;
    featuredLabel: string;
    featuredBadge: string;
    readArticle: string;
    readingTime: (formattedMinutes: string) => string;
    showingCount: (shown: string, total: string) => string;
    emptyPublishedTitle: string;
    emptyPublishedDescription: string;
    emptyFilteredTitle: string;
    emptyFilteredDescription: string;
    resetFilters: string;
  };
  reader: {
    breadcrumbBlog: string;
    breadcrumbAriaLabel: string;
    backToBlog: string;
    publishedAt: string;
    updatedAt: string;
    authorLabel: string;
    alsoAvailableIn: string;
    localeNames: Record<BlogLocale, string>;
    tocTitle: string;
    tocAriaLabel: string;
    sourceLabel: string;
    licenseLabel: string;
    copyCode: string;
    copiedCode: string;
    copiedAnnouncement: string;
    newerPost: string;
    olderPost: string;
    adjacentAriaLabel: string;
  };
}

const messagesByLocale: Record<BlogLocale, BlogMessages> = {
  fa: {
    meta: {
      title: "بلاگ و یادداشت‌های فنی",
      description: "مقاله‌ها، راهنماها و یادداشت‌های فنی دوزبانه.",
    },
    index: {
      heading: "یادداشت‌ها و مقاله‌ها",
      subtitle: "مقاله‌ها و راهنماهای فنی به‌صورت مستقیم از فایل‌های Markdown منتشر می‌شوند.",
      searchLabel: "جست‌وجو در مقاله‌ها",
      searchPlaceholder: "جستجو در مقاله‌ها...",
      clearSearch: "پاک کردن عبارت جست‌وجو",
      allArticles: "همه مقاله‌ها",
      categoriesHeading: "دسته‌بندی",
      clearCategories: "پاک کردن",
      sortHeading: "مرتب‌سازی",
      sortOptions: {
        newest: "جدیدترین‌ها",
        oldest: "قدیمی‌ترین‌ها",
        shortest: "کوتاه‌ترین زمان مطالعه",
      },
      clearAllFilters: "پاک کردن فیلترها",
      featuredLabel: "مقاله ویژه",
      featuredBadge: "ویژه",
      readArticle: "مطالعه مقاله",
      readingTime: (minutes) => `${minutes} دقیقه مطالعه`,
      showingCount: (shown, total) => `نمایش ${shown} از ${total} مقاله`,
      emptyPublishedTitle: "هنوز مقاله‌ای منتشر نشده است",
      emptyPublishedDescription:
        "به‌محض انتشار نخستین مقاله در پوشه محتوا، فهرست یادداشت‌ها در اینجا نمایش داده می‌شود.",
      emptyFilteredTitle: "مقاله‌ای با این فیلتر پیدا نشد",
      emptyFilteredDescription:
        "عبارت جست‌وجو یا دسته‌بندی را تغییر دهید یا فیلترها را به حالت اولیه برگردانید.",
      resetFilters: "نمایش همه مقاله‌ها",
    },
    reader: {
      breadcrumbBlog: "بلاگ",
      breadcrumbAriaLabel: "مسیر صفحه",
      backToBlog: "بازگشت به بلاگ",
      publishedAt: "انتشار",
      updatedAt: "به‌روزرسانی",
      authorLabel: "نویسنده",
      alsoAvailableIn: "همچنین به زبان",
      localeNames: { fa: "فارسی", en: "English" },
      tocTitle: "فهرست مطالب",
      tocAriaLabel: "فهرست بخش‌های مقاله",
      sourceLabel: "منبع",
      licenseLabel: "مجوز",
      copyCode: "کپی کد",
      copiedCode: "کپی شد",
      copiedAnnouncement: "کد در حافظه کپی شد.",
      newerPost: "مقاله جدیدتر",
      olderPost: "مقاله قدیمی‌تر",
      adjacentAriaLabel: "ناوبری مقاله‌های مجاور",
    },
  },
  en: {
    meta: {
      title: "Blog & Engineering Notes",
      description: "Bilingual articles, implementation guides, and technical notes.",
    },
    index: {
      heading: "Articles & Notes",
      subtitle: "Technical notes and implementation guides published directly from Markdown files.",
      searchLabel: "Search articles",
      searchPlaceholder: "Search articles...",
      clearSearch: "Clear search query",
      allArticles: "All articles",
      categoriesHeading: "Categories",
      clearCategories: "Reset",
      sortHeading: "Sort by",
      sortOptions: {
        newest: "Newest first",
        oldest: "Oldest first",
        shortest: "Shortest read",
      },
      clearAllFilters: "Clear filters",
      featuredLabel: "Featured",
      featuredBadge: "Featured",
      readArticle: "Read article",
      readingTime: (minutes) => `${minutes} min read`,
      showingCount: (shown, total) => `Showing ${shown} of ${total}`,
      emptyPublishedTitle: "No articles published yet",
      emptyPublishedDescription:
        "Published articles will appear here as soon as Markdown posts are added to the content directory.",
      emptyFilteredTitle: "No matching articles found",
      emptyFilteredDescription:
        "Try adjusting your search query or selected categories, or reset filters to view all articles.",
      resetFilters: "Reset filters",
    },
    reader: {
      breadcrumbBlog: "Blog",
      breadcrumbAriaLabel: "Breadcrumb",
      backToBlog: "Back to blog",
      publishedAt: "Published",
      updatedAt: "Updated",
      authorLabel: "Author",
      alsoAvailableIn: "Also available in",
      localeNames: { fa: "فارسی", en: "English" },
      tocTitle: "Table of contents",
      tocAriaLabel: "Article sections",
      sourceLabel: "Source",
      licenseLabel: "License",
      copyCode: "Copy code",
      copiedCode: "Copied",
      copiedAnnouncement: "Code copied to clipboard.",
      newerPost: "Newer article",
      olderPost: "Older article",
      adjacentAriaLabel: "Adjacent articles",
    },
  },
};

/** Return localized UI messages for blog index and reader components. */
export function getBlogMessages(locale: BlogLocale): BlogMessages {
  return messagesByLocale[locale];
}

/** Normalize Arabic/Persian characters and whitespace for bilingual search. */
export function normalizeBlogSearchText(value: string): string {
  return value
    .replace(/\u064A/g, "\u06CC")
    .replace(/\u0643/g, "\u06A9")
    .toLocaleLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Format an ISO YYYY-MM-DD date in Persian (fa) or Gregorian (en) calendar. */
export function formatBlogDate(isoDate: string, locale: BlogLocale): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return isoDate;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR-u-ca-persian" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(dt);
}
