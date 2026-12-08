"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CreditCard } from "lucide-react";
import { QuixToggle } from "@/components/vendor/quix";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface PricingSectionProps {
  locale: Locale;
  dict: Dictionary;
}

export function PricingSection({ locale, dict }: PricingSectionProps) {
  const [isAnnual, setIsAnnual] = useState(false);
  const { pricing } = dict;

  return (
    <section id="pricing" className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl ps-4 pe-4 sm:ps-6 sm:pe-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl text-start">
            <p className="text-xs font-medium text-emerald-400">
              {pricing.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance text-zinc-50 sm:text-3xl">
              {pricing.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-pretty text-zinc-400 sm:text-base">
              {pricing.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#121215] ps-3 pe-3 py-1.5 text-xs font-medium text-zinc-300">
              <CreditCard className="size-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{pricing.paymentBadge}</span>
            </div>

            <div className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#121215] ps-3.5 pe-3.5 py-2">
              <button
                type="button"
                onClick={() => setIsAnnual(false)}
                aria-pressed={!isAnnual}
                className={cn(
                  "text-xs font-medium transition-colors",
                  !isAnnual ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                {pricing.monthly}
              </button>

              <QuixToggle
                type="gradient-dot"
                checked={isAnnual}
                onChange={setIsAnnual}
                color="#10b981"
                size={44}
              />

              <button
                type="button"
                onClick={() => setIsAnnual(true)}
                aria-pressed={isAnnual}
                className={cn(
                  "inline-flex items-center gap-2 text-xs font-medium transition-colors",
                  isAnnual ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                <span>{pricing.annual}</span>
                <span className="rounded-full bg-emerald-500/15 ps-2 pe-2 py-0.5 text-[11px] font-medium text-emerald-300">
                  {pricing.saveBadge}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pricing.tiers.map((tier) => {
            const activePrice = isAnnual ? tier.annualPrice : tier.monthlyPrice;
            const isHighlighted = Boolean(tier.highlighted);

            return (
              <article
                key={tier.id}
                className={cn(
                  "flex flex-col justify-between gap-8 rounded-2xl border p-6 text-start",
                  isHighlighted
                    ? "border-emerald-500/40 bg-[#15151a]"
                    : "border-white/10 bg-[#121215]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-zinc-50">
                      {tier.name}
                    </h3>
                    {isHighlighted ? (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 ps-2.5 pe-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        {pricing.popularBadge}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2 text-sm text-zinc-400">
                    {tier.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1.5 border-b border-white/10 pb-6">
                    <span
                      dir="ltr"
                      className="text-4xl font-semibold tracking-tight tabular-nums text-zinc-50"
                    >
                      {activePrice}
                    </span>
                    <span className="text-sm text-zinc-400">
                      {pricing.perMonth}
                    </span>
                    {isAnnual && tier.monthlyPrice !== "$0" ? (
                      <span className="ms-auto text-xs text-zinc-400">
                        {pricing.billedAnnually}
                      </span>
                    ) : null}
                  </div>

                  <ul className="mt-6 flex flex-col gap-3">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-zinc-300"
                      >
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/${locale}/register`}
                  className={cn(
                    "inline-flex min-h-11 w-full items-center justify-center rounded-xl ps-4 pe-4 py-2.5 text-sm font-medium transition-colors",
                    isHighlighted
                      ? "bg-zinc-100 text-zinc-950 hover:bg-zinc-200"
                      : "border border-white/15 bg-[#18181c] text-zinc-100 hover:bg-zinc-800"
                  )}
                >
                  {pricing.cta}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
