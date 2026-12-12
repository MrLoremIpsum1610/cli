import type { ReactNode } from "react";
import Link from "next/link";
import { Calendar, Clock, User } from "lucide-react";
import { ArticleToc } from "@/components/blog/article-toc";
import { BidiText } from "@/components/blog/bidi-text";
import { getCategoryStyle } from "@/components/blog/category-styles";
import { CoverFrame } from "@/components/blog/cover-frame";
import { formatBlogDate, getBlogMessages } from "@/components/blog/messages";
import { ReadingProgress } from "@/components/blog/reading-progress";
import type { AdjacentBlogPosts, BlogLocale, BlogPost } from "@/lib/blog-schema";
import { cn } from "@/lib/utils";

interface ArticleReaderProps {
  locale: BlogLocale;
  dir: "rtl" | "ltr";
  post: BlogPost;
  adjacent: AdjacentBlogPosts;
  children: ReactNode;
}

/** Portable editorial article layout with breadcrumb header, optional cover, TOC, and adjacent links. */
export function ArticleReader({ locale, dir, post, adjacent, children }: ArticleReaderProps) {
  const messages = getBlogMessages(locale);
  const numFmt = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US");
  const catStyle = getCategoryStyle(post.category.color);
  const hasAttribution = Boolean(post.sourceName || post.sourceUrl || post.license);
  const adjacentItems = [
    adjacent.newer ? { key: "newer", label: messages.reader.newerPost, item: adjacent.newer, endCol: false } : null,
    adjacent.older ? { key: "older", label: messages.reader.olderPost, item: adjacent.older, endCol: !adjacent.newer } : null,
  ].filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return (
    <>
      <ReadingProgress targetId="blog-article-body" dir={dir} />
      <div className="mx-auto w-full max-w-7xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8">
        <article className="text-start">
          <header className="border-b border-white/10 pb-8">
            <nav aria-label={messages.reader.breadcrumbAriaLabel} className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-400 sm:text-sm">
              <Link href={`/${locale}/blog`} className="inline-flex min-h-11 items-center text-zinc-300 transition-colors hover:text-zinc-50 motion-reduce:transition-none">
                {messages.reader.breadcrumbBlog}
              </Link>
              <span aria-hidden="true" className="text-zinc-600">/</span>
              <span className="inline-flex items-center gap-2 text-zinc-200">
                <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", catStyle.dot)} />
                <span>{post.category.label}</span>
              </span>
            </nav>

            <h1 className={cn("mt-3 max-w-4xl text-2xl font-semibold text-zinc-50 sm:text-4xl [overflow-wrap:anywhere] [text-wrap:balance]", locale === "en" ? "leading-tight tracking-tight" : "leading-[1.4]")}>
              <BidiText text={post.title} locale={locale} />
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg [overflow-wrap:anywhere] [text-wrap:pretty]">
              <BidiText text={post.summary} locale={locale} />
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs text-zinc-400 sm:text-sm tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
                <span>{messages.reader.publishedAt}:</span>
                <time dateTime={post.date} className="text-zinc-200">{formatBlogDate(post.date, locale)}</time>
              </span>
              {post.updated ? (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
                  <span>{messages.reader.updatedAt}:</span>
                  <time dateTime={post.updated} className="text-zinc-200">{formatBlogDate(post.updated, locale)}</time>
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5 text-zinc-200">
                <Clock className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
                <span>{messages.index.readingTime(numFmt.format(post.readingTimeMinutes))}</span>
              </span>
              {post.author ? (
                <span className="inline-flex items-center gap-1.5 text-zinc-200">
                  <User className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
                  <span><BidiText text={post.author} locale={locale} /></span>
                </span>
              ) : null}
            </div>

            {post.tags.length > 0 || post.otherLocales.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <ul className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <li key={tag} className="rounded-md border border-white/10 bg-[#121215] px-2.5 py-1 text-xs text-zinc-300">
                      <BidiText text={tag} locale={locale} />
                    </li>
                  ))}
                </ul>
                {post.otherLocales.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 sm:text-sm">
                    <span>{messages.reader.alsoAvailableIn}:</span>
                    {post.otherLocales.map((other) => (
                      <Link
                        key={other}
                        href={`/${other}/blog/${post.slug}`}
                        className="inline-flex min-h-11 items-center rounded-lg border border-white/10 bg-[#121215] px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-200 motion-reduce:transition-none"
                      >
                        {messages.reader.localeNames[other]}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {hasAttribution ? (
              <p className="mt-4 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                {post.sourceName || post.sourceUrl ? (
                  <span>
                    {messages.reader.sourceLabel}:{" "}
                    {post.sourceUrl ? (
                      <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-emerald-300 underline decoration-emerald-400/40 underline-offset-4 hover:text-emerald-200">
                        <BidiText text={post.sourceName ?? post.sourceUrl} locale={locale} />
                      </a>
                    ) : (
                      <span className="text-zinc-200"><BidiText text={post.sourceName!} locale={locale} /></span>
                    )}
                  </span>
                ) : null}
                {(post.sourceName || post.sourceUrl) && post.license ? <span aria-hidden="true" className="mx-2 text-zinc-600">·</span> : null}
                {post.license ? (
                  <span>{messages.reader.licenseLabel}: <span className="text-zinc-200"><BidiText text={post.license} locale={locale} /></span></span>
                ) : null}
              </p>
            ) : null}

            {post.cover ? (
              <div className="mt-8 max-w-3xl overflow-hidden rounded-2xl border border-white/10">
                <CoverFrame
                  cover={post.cover}
                  alt={post.title}
                  priority
                  className="aspect-[16/9] max-h-[340px]"
                />
              </div>
            ) : null}
          </header>

          <ArticleToc variant="mobile" headings={post.headings} locale={locale} title={messages.reader.tocTitle} ariaLabel={messages.reader.tocAriaLabel} />

          <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-12 lg:items-start">
            <div id="blog-article-body" className="min-w-0 max-w-[68ch] lg:col-span-8">
              {children}
            </div>
            <ArticleToc variant="desktop" headings={post.headings} locale={locale} title={messages.reader.tocTitle} ariaLabel={messages.reader.tocAriaLabel} />
          </div>
        </article>

        {adjacentItems.length > 0 ? (
          <nav aria-label={messages.reader.adjacentAriaLabel} className="mt-14 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
            {adjacentItems.map(({ key, label, item, endCol }) => (
              <Link
                key={key}
                href={`/${locale}/blog/${item.slug}`}
                className={cn(
                  "group flex min-h-11 min-w-0 flex-col justify-between gap-2 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start transition-colors hover:border-emerald-400/40 motion-reduce:transition-none",
                  endCol && "sm:col-start-2"
                )}
              >
                <span className="text-xs font-medium text-zinc-400">{label}</span>
                <span className={cn("text-base font-medium text-zinc-100 [overflow-wrap:anywhere] transition-colors group-hover:text-emerald-300 [text-wrap:balance]", locale === "en" ? "leading-snug tracking-tight" : "leading-snug")}>
                  <BidiText text={item.title} locale={locale} />
                </span>
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
    </>
  );
}
