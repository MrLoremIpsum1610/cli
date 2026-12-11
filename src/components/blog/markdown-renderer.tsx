import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from "react";
import Markdown, { type Components } from "react-markdown";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/blog/code-block";
import { createHeadingIdResolver } from "@/lib/blog";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface MarkdownRendererProps {
  locale: Locale;
  markdown: string;
  copy: Dictionary["blog"]["reader"];
}

const safeSanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...(defaultSchema.attributes ?? {}),
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ["className", /^language-[a-z0-9-]+$/i] as [string, RegExp],
    ],
  },
};

function extractPlainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return "";
}

function InlineCode({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"code">) {
  const isBlockLang =
    typeof className === "string" && /\blanguage-/.test(className);
  if (isBlockLang) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }

  return (
    <code
      dir="ltr"
      className="inline-block rounded border border-white/10 bg-[#18181c] px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-200"
      {...props}
    >
      {children}
    </code>
  );
}

function renderBidiChildren(
  node: ReactNode,
  locale: Locale,
  keyPrefix = "b"
): ReactNode {
  if (locale !== "fa") {
    return node;
  }

  if (typeof node === "string") {
    const runs = splitBidiRuns(node);
    return runs.map((run, index) =>
      run.isLtr ? (
        <bdi
          key={`${keyPrefix}-${index}`}
          dir="ltr"
          className="inline-block tabular-nums"
        >
          {run.value}
        </bdi>
      ) : (
        <Fragment key={`${keyPrefix}-${index}`}>{run.value}</Fragment>
      )
    );
  }

  if (Array.isArray(node)) {
    return node.map((child, index) =>
      renderBidiChildren(child, locale, `${keyPrefix}-${index}`)
    );
  }

  if (isValidElement<{ children?: ReactNode }>(node)) {
    if (
      node.type === InlineCode ||
      node.type === CodeBlock ||
      node.type === "code" ||
      node.type === "pre" ||
      node.type === "bdi"
    ) {
      return node;
    }

    if (node.props.children !== undefined) {
      return cloneElement(
        node,
        { key: node.key ?? keyPrefix },
        renderBidiChildren(node.props.children, locale, `${keyPrefix}-c`)
      );
    }
  }

  return node;
}

/**
 * Pure server-side Markdown renderer using GFM, strict HTML sanitization,
 * heading anchor IDs synchronized with the article TOC, and Persian Bidi isolation.
 */
export function MarkdownRenderer({
  locale,
  markdown,
  copy,
}: MarkdownRendererProps) {
  const resolveHeadingId = createHeadingIdResolver();
  const bodyLineHeight = locale === "fa" ? "leading-[1.95]" : "leading-[1.75]";
  const listLineHeight = locale === "fa" ? "leading-[1.9]" : "leading-[1.7]";

  const components: Components = {
    h2: ({ node: _node, children, ...props }) => {
      const headingText = extractPlainText(children).replace(/\s+/g, " ").trim();
      const id = resolveHeadingId(headingText);
      return (
        <h2
          id={id}
          className={cn(
            "mt-10 mb-4 scroll-mt-24 border-b border-white/10 pb-2.5 text-xl font-semibold text-zinc-50 sm:text-2xl",
            locale === "en" && "tracking-tight",
            locale === "fa" && "leading-snug"
          )}
          {...props}
        >
          {renderBidiChildren(children, locale, `h2-${id}`)}
        </h2>
      );
    },
    h3: ({ node: _node, children, ...props }) => {
      const headingText = extractPlainText(children).replace(/\s+/g, " ").trim();
      const id = resolveHeadingId(headingText);
      return (
        <h3
          id={id}
          className={cn(
            "mt-7 mb-3 scroll-mt-24 text-lg font-semibold text-zinc-100",
            locale === "en" && "tracking-tight",
            locale === "fa" && "leading-snug"
          )}
          {...props}
        >
          {renderBidiChildren(children, locale, `h3-${id}`)}
        </h3>
      );
    },
    p: ({ node: _node, children, ...props }) => (
      <p
        className={cn(
          "my-4 text-[15px] text-zinc-300 sm:text-base",
          bodyLineHeight
        )}
        {...props}
      >
        {renderBidiChildren(children, locale, "p")}
      </p>
    ),
    ul: ({ node: _node, children, ...props }) => (
      <ul
        className={cn(
          "my-4 list-disc space-y-2 ps-6 text-[15px] text-zinc-300 sm:text-base",
          listLineHeight
        )}
        {...props}
      >
        {children}
      </ul>
    ),
    ol: ({ node: _node, children, ...props }) => (
      <ol
        className={cn(
          "my-4 list-decimal space-y-2 ps-6 text-[15px] text-zinc-300 sm:text-base",
          listLineHeight
        )}
        {...props}
      >
        {children}
      </ol>
    ),
    li: ({ node: _node, children, ...props }) => (
      <li className="text-zinc-300" {...props}>
        {renderBidiChildren(children, locale, "li")}
      </li>
    ),
    blockquote: ({ node: _node, children, ...props }) => (
      <blockquote
        className={cn(
          "my-6 rounded-e-xl border-s-2 border-emerald-500/60 bg-[#121215] px-4 py-3.5 text-sm text-zinc-200 sm:text-[15px]",
          bodyLineHeight
        )}
        {...props}
      >
        {renderBidiChildren(children, locale, "bq")}
      </blockquote>
    ),
    strong: ({ node: _node, children, ...props }) => (
      <strong className="font-semibold text-zinc-100" {...props}>
        {children}
      </strong>
    ),
    hr: ({ node: _node, ...props }) => (
      <hr className="my-8 border-white/10" {...props} />
    ),
    a: ({ node: _node, href, children, ...props }) => {
      const isExternal =
        typeof href === "string" &&
        (href.startsWith("http://") || href.startsWith("https://"));
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-emerald-300 underline decoration-emerald-400/40 underline-offset-4 transition-colors hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/60"
          {...props}
        >
          {children}
        </a>
      );
    },
    table: ({ node: _node, children, ...props }) => (
      <div
        tabIndex={0}
        role="region"
        aria-label={copy.tableRegionLabel}
        className="my-6 w-full min-w-0 overflow-x-auto rounded-xl border border-white/10 bg-[#0d0d10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
      >
        <table
          className="w-full min-w-[480px] border-collapse text-start text-sm"
          {...props}
        >
          {children}
        </table>
      </div>
    ),
    thead: ({ node: _node, children, ...props }) => (
      <thead className="bg-[#121215] text-xs font-medium text-zinc-300" {...props}>
        {children}
      </thead>
    ),
    th: ({ node: _node, children, ...props }) => (
      <th
        className="border-b border-white/10 px-4 py-3 text-start font-medium text-zinc-200"
        {...props}
      >
        {renderBidiChildren(children, locale, "th")}
      </th>
    ),
    td: ({ node: _node, children, ...props }) => (
      <td
        className="border-b border-white/10 px-4 py-3 text-start text-zinc-300 align-top"
        {...props}
      >
        {renderBidiChildren(children, locale, "td")}
      </td>
    ),
    pre: ({ node: _node, children, ...props }) => {
      const codeElement = Children.toArray(children).find(
        (child): child is ReactElement<{ className?: string; children?: ReactNode }> =>
          isValidElement(child)
      );

      if (codeElement) {
        const className =
          typeof codeElement.props.className === "string"
            ? codeElement.props.className
            : "";
        const language = /language-([a-z0-9-]+)/i.exec(className)?.[1];
        const codeText = extractPlainText(codeElement.props.children);

        return (
          <CodeBlock
            code={codeText}
            language={language}
            copyLabel={copy.copyCode}
            copiedLabel={copy.copiedCode}
            copiedAnnouncement={copy.copiedCodeAnnouncement}
            copyError={copy.copyCodeError}
          />
        );
      }

      return (
        <pre
          dir="ltr"
          className="my-6 w-full min-w-0 overflow-x-auto rounded-xl border border-white/10 bg-[#0d0d10] p-4 text-start font-mono text-[13px] leading-relaxed text-zinc-200"
          {...props}
        >
          {children}
        </pre>
      );
    },
    code: ({ node: _node, ...props }) => <InlineCode {...props} />,
  };

  return (
    <div className="min-w-0 text-start">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeSanitize, safeSanitizeSchema]]}
        components={components}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
