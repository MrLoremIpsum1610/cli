import Link from "next/link";
import { Calendar, Clock, User } from "lucide-react";
import { BidiText } from "@/components/blog/bidi-text";
import { CoverFrame } from "@/components/blog/cover-frame";
import { formatBlogDate, type BlogMessages } from "@/components/blog/messages";
import type { BlogLocale, BlogPostSummary } from "@/lib/blog-schema";
import { cn } from "@/lib/utils";

interface BlogCardProps {
  post: BlogPostSummary;
  locale: BlogLocale;
  messages: BlogMessages;
  formattedMinutes: string;
  showFeaturedPin?: boolean;
  priority?: boolean;
}

/** Uniform thumbnail article card wrapped in a single accessible link surface. */
export function BlogCard({
  post,
  locale,
  messages,
  formattedMinutes,
  showFeaturedPin = false,
  priority = false,
}: BlogCardProps) {
  return (
    <Link
      href={`/${locale}/blog/${post.slug}`}
      className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#121215] transition-colors hover:border-white/25 motion-reduce:transition-none"
    >
      <div className="relative">
        <CoverFrame
          cover={post.cover}
          alt={post.title}
          categoryLabel={post.category.label}
          categoryColor={post.category.color}
          priority={priority}
        />
        {showFeaturedPin ? (
          <span className="absolute top-3 end-3 inline-flex items-center rounded-lg border border-white/10 bg-zinc-950/80 px-2.5 py-1 text-xs font-medium text-emerald-300 backdrop-blur-sm">
            {messages.index.featuredBadge}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h2
          className={cn(
            "text-base font-semibold text-zinc-50 [overflow-wrap:anywhere] transition-colors group-hover:text-emerald-300 [text-wrap:balance]",
            locale === "en" ? "leading-snug tracking-tight" : "leading-[1.45]"
          )}
        >
          <BidiText text={post.title} locale={locale} />
        </h2>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400 [overflow-wrap:anywhere]">
          <BidiText text={post.summary} locale={locale} />
        </p>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/10 pt-3 text-xs text-zinc-400 tabular-nums">
            {post.author ? (
              <span className="inline-flex items-center gap-1.5">
                <User className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                <span>
                  <BidiText text={post.author} locale={locale} />
                </span>
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
              <time dateTime={post.date}>{formatBlogDate(post.date, locale)}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
              <span>{messages.index.readingTime(formattedMinutes)}</span>
            </span>
          </div>

          <div className="mt-3 flex min-h-11 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/12 px-3 py-2 text-sm font-medium text-emerald-300 transition-colors group-hover:bg-emerald-500 group-hover:text-zinc-950 group-focus-visible:bg-emerald-500 group-focus-visible:text-zinc-950 motion-reduce:transition-none">
            {messages.index.readArticle}
          </div>
        </div>
      </div>
    </Link>
  );
}
