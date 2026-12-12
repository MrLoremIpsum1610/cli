import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import Markdown, { type Components } from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { BidiText } from "@/components/blog/bidi-text";
import { CodeBlock } from "@/components/blog/code-block";
import { getBlogMessages } from "@/components/blog/messages";
import type { BlogHeading, BlogLocale } from "@/lib/blog-schema";
import { cn } from "@/lib/utils";

interface MarkdownArticleProps {
  content: string;
  locale: BlogLocale;
  headings: BlogHeading[];
}

function extractPlainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return "";
}

function InlineCode({ children }: { children?: ReactNode }) {
  return (
    <code
      dir="ltr"
      className="inline-block rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.875em] text-emerald-300"
    >
      {children}
    </code>
  );
}

function renderBidiChildren(node: ReactNode, locale: BlogLocale): ReactNode {
  if (locale !== "fa") return node;
  if (typeof node === "string") return <BidiText text={node} locale={locale} />;
  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <Fragment key={idx}>{renderBidiChildren(child, locale)}</Fragment>
    ));
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    if (node.type === "code" || node.type === "pre" || node.type === InlineCode) {
      return node;
    }
    if (node.props.children !== undefined) {
      return cloneElement(node, undefined, renderBidiChildren(node.props.children, locale));
    }
  }
  return node;
}

/**
 * Sanitized Markdown renderer consuming precomputed heading IDs sequentially
 * per render without module or ref mutation (React StrictMode safe).
 */
export function MarkdownArticle({ content, locale, headings }: MarkdownArticleProps) {
  const messages = getBlogMessages(locale);
  let headingCursor = 0;

  const components: Components = {
    h2: ({ children }) => {
      const id = headings[headingCursor++]?.id;
      return (
        <h2
          id={id}
          className={cn(
            "mt-10 mb-4 scroll-mt-24 text-2xl font-semibold text-zinc-50 [overflow-wrap:anywhere]",
            locale === "en" ? "leading-snug tracking-tight" : "leading-[1.45]"
          )}
        >
          {renderBidiChildren(children, locale)}
        </h2>
      );
    },
    h3: ({ children }) => {
      const id = headings[headingCursor++]?.id;
      return (
        <h3
          id={id}
          className={cn(
            "mt-8 mb-3 scroll-mt-24 text-xl font-semibold text-zinc-100 [overflow-wrap:anywhere]",
            locale === "en" ? "leading-snug tracking-tight" : "leading-[1.45]"
          )}
        >
          {renderBidiChildren(children, locale)}
        </h3>
      );
    },
    p: ({ children }) => (
      <p className="my-4 text-base leading-[1.85] text-zinc-200 [overflow-wrap:anywhere]">
        {renderBidiChildren(children, locale)}
      </p>
    ),
    ul: ({ children }) => (
      <ul className="my-4 list-disc space-y-2 ps-6 text-base leading-[1.8] text-zinc-200">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-4 list-decimal space-y-2 ps-6 text-base leading-[1.8] text-zinc-200">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="[overflow-wrap:anywhere]">{renderBidiChildren(children, locale)}</li>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-6 border-s-2 border-emerald-400/50 bg-white/[0.02] py-2 ps-4 pe-3 text-zinc-300">
        {children}
      </blockquote>
    ),
    a: ({ href, children }) => {
      const isExternal = typeof href === "string" && /^https?:\/\//i.test(href);
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="font-medium text-emerald-300 underline decoration-emerald-400/40 underline-offset-4 transition-colors hover:text-emerald-200 motion-reduce:transition-none"
        >
          {renderBidiChildren(children, locale)}
        </a>
      );
    },
    code: InlineCode,
    pre: ({ children }) => {
      const child = Children.toArray(children)[0] as
        | ReactElement<{ className?: string; children?: ReactNode }>
        | undefined;
      const lang = child?.props?.className?.match(/language-([\w+-]+)/)?.[1];
      const rawCode = extractPlainText(child?.props?.children ?? children).replace(/\n$/, "");
      return (
        <CodeBlock
          code={rawCode}
          language={lang}
          copyLabel={messages.reader.copyCode}
          copiedLabel={messages.reader.copiedCode}
          copiedAnnouncement={messages.reader.copiedAnnouncement}
        />
      );
    },
    table: ({ children }) => (
      <div
        tabIndex={0}
        className="my-6 w-full overflow-x-auto rounded-xl border border-white/10 bg-[#121215] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
      >
        <table className="w-full min-w-[32rem] border-collapse text-start text-sm">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => <thead className="border-b border-white/10 bg-white/[0.03]">{children}</thead>,
    tr: ({ children }) => <tr className="border-b border-white/10 last:border-b-0">{children}</tr>,
    th: ({ children }) => (
      <th scope="col" className="px-4 py-3 text-start font-semibold text-zinc-100">
        {renderBidiChildren(children, locale)}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-3 text-start text-zinc-300">
        {renderBidiChildren(children, locale)}
      </td>
    ),
    hr: () => <hr className="my-8 border-white/10" />,
    img: ({ src, alt }) => {
      if (typeof src !== "string" || !src) return null;
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? ""}
          className="my-6 h-auto max-w-full rounded-xl border border-white/10"
        />
      );
    },
  };

  return (
    <div className="text-start">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={components}
      >
        {content}
      </Markdown>
    </div>
  );
}
