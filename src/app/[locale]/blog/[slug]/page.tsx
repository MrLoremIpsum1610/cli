import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleReader } from "@/components/blog/article-reader";
import { MarkdownArticle } from "@/components/blog/markdown-article";
import { getBlogMessages } from "@/components/blog/messages";
import { getAdjacentPosts, getBlogPostBySlug } from "@/lib/blog";
import { getDirection, isValidLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    return { title: "Blog" };
  }

  const messages = getBlogMessages(locale);
  const post = getBlogPostBySlug(locale, slug);

  if (!post) {
    return { title: messages.meta.title };
  }

  return {
    title: `${post.title} | ${messages.meta.title}`,
    description: post.summary,
  };
}

/** Portable bilingual article reader route. */
export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const post = getBlogPostBySlug(locale, slug);
  if (!post) {
    notFound();
  }

  const dir = getDirection(locale);
  const adjacent = getAdjacentPosts(locale, slug);

  return (
    <main dir={dir} className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground">
      <ArticleReader locale={locale} dir={dir} post={post} adjacent={adjacent}>
        <MarkdownArticle
          content={post.content}
          locale={locale}
          headings={post.headings}
        />
      </ArticleReader>
    </main>
  );
}
