"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

interface CodeBlockProps {
  code: string;
  language?: string;
  copyLabel: string;
  copiedLabel: string;
  copiedAnnouncement: string;
  copyError: string;
}

async function copySnippetToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy selection fallback when Clipboard API is restricted.
    }
  }

  if (typeof document === "undefined") {
    return false;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.insetInlineStart = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

/** LTR fenced code container with localized clipboard copy control. */
export function CodeBlock({
  code,
  language,
  copyLabel,
  copiedLabel,
  copiedAnnouncement,
  copyError,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const normalizedCode = code.replace(/\n$/, "");
  const displayLanguage =
    language && language.trim().length > 0
      ? language.trim().toUpperCase()
      : "CODE";

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    const ok = await copySnippetToClipboard(normalizedCode);
    if (!ok) {
      toast.error(copyError);
      return;
    }

    setCopied(true);
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setCopied(false);
    }, 2000);
  }

  return (
    <div className="my-6 w-full min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#0d0d10]">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#121215] px-4 py-2">
        <span
          dir="ltr"
          className="font-mono text-xs font-medium text-zinc-400"
        >
          {displayLanguage}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : copyLabel}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/10 hover:bg-white/5 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/60"
        >
          {copied ? (
            <Check
              className="size-3.5 shrink-0 text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <Copy className="size-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{copied ? copiedLabel : copyLabel}</span>
          <span className="sr-only" role="status" aria-live="polite">
            {copied ? copiedAnnouncement : ""}
          </span>
        </button>
      </div>

      <pre
        dir="ltr"
        tabIndex={0}
        className="w-full min-w-0 overflow-x-auto p-4 text-start font-mono text-[13px] leading-relaxed text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
      >
        <code>{normalizedCode}</code>
      </pre>
    </div>
  );
}
