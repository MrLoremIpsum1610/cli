import type { BidiSegment, BlogHeading } from "./blog-schema";

const LTR_ATOM =
  "(?:[/@#]?[A-Za-z0-9]+(?:[._:/+#@-]+[A-Za-z0-9]+)*(?::\\/\\/|\\+{2}|#)?)";
const LTR_SEP = "(?:[ \\t]+|[ \\t]*[/-][ \\t]*|:[ \\t]+)";
const LTR_PAREN_GROUP = `(?:[ \\t]*\\(${LTR_ATOM}(?:${LTR_SEP}${LTR_ATOM})*\\))`;
const LTR_PART = `(?:${LTR_ATOM}${LTR_PAREN_GROUP}?)`;
const LTR_RUN_SOURCE = `${LTR_PART}(?:${LTR_SEP}${LTR_PART})*`;

function isCrossScriptBoundary(a: string, b: string): boolean {
  if (!a || !b) return false;
  const aArabic = /[\p{Script=Arabic}]/u.test(a);
  const bArabic = /[\p{Script=Arabic}]/u.test(b);
  const aLatin = /[A-Za-z0-9]/.test(a);
  const bLatin = /[A-Za-z0-9]/.test(b);
  return (aArabic && bLatin) || (aLatin && bArabic);
}

function unwrapInline(input: string, pattern: RegExp, innerGroup: number): string {
  return input.replace(pattern, (...args) => {
    const inner = String(args[innerGroup] ?? "");
    const offset = args[args.length - 2] as number;
    const matchLen = String(args[0]).length;
    const prev = offset > 0 ? input[offset - 1] : "";
    const next = input[offset + matchLen] ?? "";
    const lead = isCrossScriptBoundary(prev, inner[0] ?? "") ? " " : "";
    const trail = isCrossScriptBoundary(inner.at(-1) ?? "", next) ? " " : "";
    return `${lead}${inner}${trail}`;
  });
}

/** Strip inline Markdown syntax while preserving inner text and word boundaries. */
function stripInlineMarkdown(raw: string): string {
  let text = unwrapInline(raw, /!\[([^\]]*)\]\([^)]*\)/g, 1);
  text = unwrapInline(text, /\[([^\]]+)\]\([^)]*\)/g, 1);
  text = unwrapInline(text, /(`+)([^`]+?)\1/g, 2);
  text = unwrapInline(text, /(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, 2);
  text = unwrapInline(text, /(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, 2);
  text = unwrapInline(text, /(\*|_)(?=\S)(.+?)(?<=\S)\1/g, 2);
  return text
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** Generate a Unicode-safe unique heading ID from plain heading text. */
function createUniqueHeadingId(
  plainText: string,
  usedIds: Set<string>,
  baseCounts: Map<string, number>
): string {
  const normalized = plainText
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

  const base = normalized.length > 0 ? normalized : "section";
  let count = baseCounts.get(base) ?? 0;
  let candidate = count === 0 ? base : `${base}-${count + 1}`;

  while (usedIds.has(candidate)) {
    count += 1;
    candidate = `${base}-${count + 1}`;
  }

  baseCounts.set(base, count + 1);
  usedIds.add(candidate);
  return candidate;
}

/**
 * Extract level-2 and level-3 Markdown headings outside fenced code blocks.
 * Serves as the single source of truth for heading anchor IDs.
 */
export function extractMarkdownHeadings(markdown: string): BlogHeading[] {
  const headings: BlogHeading[] = [];
  const usedIds = new Set<string>();
  const baseCounts = new Map<string, number>();
  let fence: { char: string; len: number } | null = null;

  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fenceMatch) {
      const [, marker, info] = fenceMatch;
      if (!fence && !(marker[0] === "`" && info.includes("`"))) {
        fence = { char: marker[0], len: marker.length };
        continue;
      }
      if (
        fence &&
        marker[0] === fence.char &&
        marker.length >= fence.len &&
        info.trim() === ""
      ) {
        fence = null;
        continue;
      }
    }

    if (fence) continue;

    const headingMatch = /^ {0,3}(#{2,3})[ \t]+(.+?)(?:[ \t]+#+[ \t]*)?$/.exec(line);
    if (!headingMatch) continue;

    const level = headingMatch[1].length as 2 | 3;
    const text = stripInlineMarkdown(headingMatch[2]);
    if (!text) continue;

    const id = createUniqueHeadingId(text, usedIds, baseCounts);
    headings.push({ id, text, level });
  }

  return headings;
}

/**
 * Split mixed RTL/LTR text into contiguous segments, grouping multi-word Latin
 * phrases, versions, and identifiers into unified LTR runs. Joining the
 * returned segments reproduces the exact input string verbatim.
 */
export function segmentBidiText(text: string): BidiSegment[] {
  if (!text) return [];

  const regex = new RegExp(LTR_RUN_SOURCE, "g");
  const segments: BidiSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(regex)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, index), isLtr: false });
    }
    segments.push({ text: match[0], isLtr: true });
    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), isLtr: false });
  }

  return segments;
}
