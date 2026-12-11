import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticleReader } from "@/components/blog/blog-article-reader";
import { MarkdownRenderer } from "@/components/blog/markdown-renderer";
import { getAdjacentPosts, getBlogPostBySlug } from "@/lib/blog";
import { getDictionary, getDirection, isValidLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    return { title: "NexusAI" };
  }

  const dict = getDictionary(locale);
  const post = getBlogPostBySlug(locale, slug);

  if (!post) {
    return { title: dict.blog.metaTitle };
  }

  return {
    title: `${post.title} | ${dict.appName}`,
    description: post.excerpt,
  };
}

/** Server entry page for reading an individual bilingual engineering note. */
export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const dir = getDirection(locale);
  const post = getBlogPostBySlug(locale, slug);

  if (!post) {
    notFound();
  }

  const adjacent = getAdjacentPosts(locale, slug);

  return (
    <main
      dir={dir}
      className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground"
    >
      <BlogArticleReader
        locale={locale}
        dir={dir}
        copy={dict.blog}
        post={post}
        headings={post.headings}
        adjacent={adjacent}
      >
        <MarkdownRenderer
          locale={locale}
          markdown={post.bodyMarkdown}
          copy={dict.blog.reader}
        />
      </BlogArticleReader>
    </main>
  );
}
