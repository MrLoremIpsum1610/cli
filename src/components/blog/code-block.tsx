"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language?: string;
  copyLabel: string;
  copiedLabel: string;
  copiedAnnouncement: string;
}

function legacyCopyText(text: string): boolean {
  const prev = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    prev?.focus({ preventScroll: true });
  }
}

/** LTR fenced code block container with language label and accessible copy button. */
export function CodeBlock({
  code,
  language,
  copyLabel,
  copiedLabel,
  copiedAnnouncement,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef("");

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(code);
      ok = true;
    } catch {
      try {
        ok = legacyCopyText(code);
      } catch {
        ok = false;
      }
    }

    if (!ok) return;

    if (timerRef.current) clearTimeout(timerRef.current);
    setCopied(true);
    const nextMsg =
      lastAnnouncementRef.current === copiedAnnouncement
        ? `${copiedAnnouncement}\u00A0`
        : copiedAnnouncement;
    lastAnnouncementRef.current = nextMsg;
    setLiveMsg(nextMsg);

    timerRef.current = setTimeout(() => {
      setCopied(false);
      setLiveMsg("");
    }, 2000);
  }

  return (
    <div
      dir="ltr"
      className="my-6 overflow-hidden rounded-xl border border-white/10 bg-[#0d0d10]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-4 py-1.5">
        <span className="font-mono text-xs text-zinc-400">
          {language || "text"}
        </span>
        <div className="flex items-center">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-zinc-50 motion-reduce:transition-none"
          >
            {copied ? (
              <Check className="size-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{copied ? copiedLabel : copyLabel}</span>
          </button>
          <span className="sr-only" role="status" aria-live="polite">
            {liveMsg}
          </span>
        </div>
      </div>
      <pre
        tabIndex={0}
        role="region"
        aria-label={language || "code"}
        className="overflow-x-auto p-4 text-sm leading-relaxed text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/70"
      >
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}
