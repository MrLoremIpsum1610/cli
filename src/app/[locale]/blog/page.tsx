import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndex } from "@/components/blog/blog-index";
import { getBlogMessages } from "@/components/blog/messages";
import { getBlogPosts, getCategories } from "@/lib/blog";
import { getDirection, isValidLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return { title: "Blog" };
  }

  const messages = getBlogMessages(locale);
  return {
    title: messages.meta.title,
    description: messages.meta.description,
  };
}

/** Portable bilingual blog index route. */
export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dir = getDirection(locale);
  const posts = getBlogPosts(locale);
  const categories = getCategories(locale);

  return (
    <main dir={dir} className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground">
      <BlogIndex
        locale={locale}
        dir={dir}
        posts={posts}
        categories={categories}
      />
    </main>
  );
}
