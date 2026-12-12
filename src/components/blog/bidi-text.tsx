import { Fragment } from "react";
import { segmentBidiText } from "@/lib/blog-bidi";
import type { BlogLocale } from "@/lib/blog-schema";

interface BidiTextProps {
  text: string;
  locale?: BlogLocale;
}

/**
 * Render mixed RTL/LTR text with directional isolation on unified Latin runs.
 */
export function BidiText({ text, locale }: BidiTextProps) {
  if (locale === "en" && !/[\u0590-\u08FF]/u.test(text)) {
    return <>{text}</>;
  }

  const segments = segmentBidiText(text);

  return (
    <>
      {segments.map((segment, index) =>
        segment.isLtr ? (
          <bdi
            key={`${index}-${segment.text}`}
            dir="ltr"
            className="inline-block max-w-full"
          >
            {segment.text}
          </bdi>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        )
      )}
    </>
  );
}
