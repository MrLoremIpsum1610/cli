import { notFound } from "next/navigation";
import { getBlogPosts } from "@/lib/blog";
import { getDirection, isValidLocale } from "@/lib/i18n";

/** Temporary minimal server index route verifying blog filesystem loading. */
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

  return (
    <main dir={dir} className="mx-auto max-w-4xl px-4 py-12 text-foreground">
      <h1 className="text-2xl font-semibold">
        {locale === "fa" ? "مقاله‌ها" : "Blog"}
      </h1>
      <ul className="mt-6 space-y-4">
        {posts.map((post) => (
          <li
            key={post.slug}
            className="rounded-xl border border-white/10 bg-[#121215] p-4"
          >
            <h2 className="text-lg font-medium">{post.title}</h2>
            <p className="mt-1 text-sm text-zinc-400">{post.summary}</p>
            <p className="mt-2 text-xs text-zinc-500">
              {post.category.label} | {post.date}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
