"use client";

import { useLocale } from "@/lib/beui-i18n";
import { cn } from "@/lib/utils";
import { useVolumeProfile } from "./context";

function formatSharePercent(share: number, locale?: string): string {
  if (!locale) return `${(share * 100).toFixed(1)}%`;
  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(share);
}

export function VolumeProfileSummary({ className }: { className?: string }) {
  const { locale } = useLocale();
  const { rows, totalVolume, poc, valueArea, formatPrice, formatVolume, unit, color, pocColor, t } =
    useVolumeProfile();
  if (!rows.length) return null;
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-4 text-xs sm:grid-cols-3",
        className,
      )}
    >
      <div className="space-y-1.5">
        <dt className="text-muted-foreground">{t("totalVolume")}</dt>
        <dd className="font-sans font-medium tabular-nums">
          {t("amount", { volume: formatVolume(totalVolume), unit })}
        </dd>
      </div>
      <div className="space-y-1.5">
        <dt className="flex items-center gap-1.5 text-muted-foreground">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full"
            style={{ backgroundColor: pocColor }}
          />
          {t("poc")}
        </dt>
        <dd className="font-sans font-medium tabular-nums">{poc ? formatPrice(poc.price) : "–"}</dd>
      </div>
      {valueArea ? (
        <div className="col-span-2 space-y-1.5 sm:col-span-1">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            {t("valueArea", { target: Math.round(valueArea.target * 100) })}
          </dt>
          <dd className="font-sans font-medium tabular-nums">
            {formatPrice(valueArea.priceLow)} – {formatPrice(valueArea.priceHigh)}
          </dd>
          <dd className="text-muted-foreground">
            {t("shareOfVolume", { share: formatSharePercent(valueArea.share, locale) })}
          </dd>
        </div>
      ) : null}
    </dl>
  );
}
