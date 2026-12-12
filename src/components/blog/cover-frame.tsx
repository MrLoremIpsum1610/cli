import { getCategoryStyle } from "@/components/blog/category-styles";
import type { CategoryColor } from "@/lib/blog-schema";
import { cn } from "@/lib/utils";

interface CoverFrameProps {
  cover?: string;
  alt: string;
  categoryLabel?: string;
  categoryColor?: CategoryColor;
  priority?: boolean;
  className?: string;
}

/**
 * 16:10 thumbnail frame with restrained architectural SVG fallback and optional
 * corner category indicator.
 */
export function CoverFrame({
  cover,
  alt,
  categoryLabel,
  categoryColor,
  priority = false,
  className,
}: CoverFrameProps) {
  return (
    <div
      className={cn(
        "relative aspect-[16/10] w-full overflow-hidden bg-[#0d0d10]",
        className
      )}
    >
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt={alt}
          width={1200}
          height={750}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 750"
          className="h-full w-full"
        >
          <rect width="1200" height="750" fill="#0d0d10" />
          <g opacity="0.08" stroke="#ffffff" strokeWidth="1">
            <line x1="0" y1="150" x2="1200" y2="150" />
            <line x1="0" y1="375" x2="1200" y2="375" />
            <line x1="0" y1="600" x2="1200" y2="600" />
            <line x1="300" y1="0" x2="300" y2="750" />
            <line x1="600" y1="0" x2="600" y2="750" />
            <line x1="900" y1="0" x2="900" y2="750" />
          </g>
          <rect
            x="220"
            y="185"
            width="760"
            height="380"
            rx="16"
            fill="#121215"
            stroke="#ffffff"
            strokeOpacity="0.1"
            strokeWidth="1.5"
          />
          <rect
            x="270"
            y="245"
            width="280"
            height="14"
            rx="7"
            fill="#fafafa"
            fillOpacity="0.22"
          />
          <rect
            x="270"
            y="286"
            width="520"
            height="10"
            rx="5"
            fill="#a1a1aa"
            fillOpacity="0.18"
          />
          <rect
            x="270"
            y="314"
            width="420"
            height="10"
            rx="5"
            fill="#a1a1aa"
            fillOpacity="0.14"
          />
        </svg>
      )}

      {categoryLabel && categoryColor ? (
        <span className="absolute top-3 start-3 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-950/80 px-2.5 py-1 text-xs font-medium text-zinc-200 backdrop-blur-sm">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              getCategoryStyle(categoryColor).dot
            )}
          />
          <span>{categoryLabel}</span>
        </span>
      ) : null}
    </div>
  );
}
