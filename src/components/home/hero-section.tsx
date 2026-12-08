import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroGlassCard } from "@/components/home/hero-glass-card";
import type { Dictionary, Direction, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
}

function TetherMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 339.43 295.27"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path
        d="m62.15 1.45-61.89 130a2.52 2.52 0 0 0 .54 2.94l167.15 160.17a2.55 2.55 0 0 0 3.53 0L338.63 134.4a2.52 2.52 0 0 0 .54-2.94l-61.89-130A2.5 2.5 0 0 0 275 0H64.45a2.5 2.5 0 0 0-2.3 1.45Z"
        fill="#50af95"
        fillRule="evenodd"
      />
      <path
        d="M191.19 144.8c-1.2.09-7.4.46-21.23.46-11 0-18.81-.33-21.55-.46-42.51-1.87-74.24-9.27-74.24-18.13s31.73-16.25 74.24-18.15v28.91c2.78.2 10.74.67 21.74.67 13.2 0 19.81-.55 21-.66v-28.9c42.42 1.89 74.08 9.29 74.08 18.13s-31.65 16.24-74.08 18.12Zm0-39.25V79.68h59.2V40.23H89.21v39.45h59.19v25.86c-48.11 2.21-84.29 11.74-84.29 23.16s36.18 20.94 84.29 23.16v82.9h42.78v-82.93c48-2.21 84.12-11.73 84.12-23.14s-36.09-20.93-84.12-23.15Zm0 0Z"
        fill="#fff"
        fillRule="evenodd"
      />
    </svg>
  );
}

function UsdcMark() {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path
        d="M48 95C73.9574 95 95 73.9574 95 48C95 22.0426 73.9574 1 48 1C22.0426 1 1 22.0426 1 48C1 73.9574 22.0426 95 48 95Z"
        fill="#0B53BF"
      />
      <path
        d="M56.4609 13.7778V19.8291C68.5341 23.4716 77.3759 34.6928 77.3759 47.9997C77.3759 61.3066 68.5341 72.5278 56.4609 76.1703V82.2216C71.8534 78.4616 83.2509 64.5672 83.2509 47.9997C83.2509 31.4322 71.8534 17.5378 56.4609 13.7778Z"
        fill="white"
      />
      <path
        d="M18.625 47.9997C18.625 34.6928 27.4669 23.4716 39.54 19.8291V13.7778C24.1475 17.5378 12.75 31.4322 12.75 47.9997C12.75 64.5672 24.1475 78.4616 39.54 82.2216V76.1703C27.4669 72.5572 18.625 61.3066 18.625 47.9997Z"
        fill="white"
      />
      <path
        d="M60.6319 54.5506C60.6319 42.5362 41.8025 47.4713 41.8025 40.8325C41.8025 38.4531 43.7119 36.9256 47.3544 36.9256C51.7019 36.9256 53.2 39.0406 53.67 41.89H59.6625C59.1279 36.5426 56.0588 33.1662 50.9382 32.1604V27.4375H45.0632V31.9918C39.4534 32.7062 35.9275 35.973 35.9275 40.8325C35.9275 52.9056 54.7863 48.3819 54.7863 54.9031C54.7863 57.3706 52.4069 59.0156 48.3825 59.0156C43.1244 59.0156 41.3913 56.695 40.745 53.4931H34.8994C35.2781 59.3502 38.8897 63.0159 45.0632 63.9307V68.5625H50.9382V63.9923C56.9633 63.2139 60.6319 59.7089 60.6319 54.5506Z"
        fill="white"
      />
    </svg>
  );
}

function EthereumMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <g fill="none" fillRule="evenodd">
        <circle cx="16" cy="16" r="16" fill="#627EEA" />
        <g fill="#FFF" fillRule="nonzero">
          <path fillOpacity=".602" d="M16.498 4v8.87l7.497 3.35z" />
          <path d="M16.498 4L9 16.22l7.498-3.35z" />
          <path fillOpacity=".602" d="M16.498 21.968v6.027L24 17.616z" />
          <path d="M16.498 27.995v-6.028L9 17.616z" />
          <path fillOpacity=".2" d="M16.498 20.573l7.497-4.353-7.497-3.348z" />
          <path fillOpacity=".602" d="M9 16.22l7.498 4.353v-7.701z" />
        </g>
      </g>
    </svg>
  );
}

function GithubMark() {
  return (
    <svg
      viewBox="0 0 1024 1024"
      fill="none"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 0C3.58 0 0 3.58 0 8C0 11.54 2.29 14.53 5.47 15.59C5.87 15.66 6.02 15.42 6.02 15.21C6.02 15.02 6.01 14.39 6.01 13.72C4 14.09 3.48 13.23 3.32 12.78C3.23 12.55 2.84 11.84 2.5 11.65C2.22 11.5 1.82 11.13 2.49 11.12C3.12 11.11 3.57 11.7 3.72 11.94C4.44 13.15 5.59 12.81 6.05 12.6C6.12 12.08 6.33 11.73 6.56 11.53C4.78 11.33 2.92 10.64 2.92 7.58C2.92 6.71 3.23 5.99 3.74 5.43C3.66 5.23 3.38 4.41 3.82 3.31C3.82 3.31 4.49 3.1 6.02 4.13C6.66 3.95 7.34 3.86 8.02 3.86C8.7 3.86 9.38 3.95 10.02 4.13C11.55 3.09 12.22 3.31 12.22 3.31C12.66 4.41 12.38 5.23 12.3 5.43C12.81 5.99 13.12 6.7 13.12 7.58C13.12 10.65 11.25 11.33 9.47 11.53C9.76 11.78 10.01 12.26 10.01 13.01C10.01 14.08 10 14.94 10 15.21C10 15.42 10.15 15.67 10.55 15.59C13.71 14.53 16 11.53 16 8C16 3.58 12.42 0 8 0Z"
        transform="scale(64)"
        fill="#fafafa"
      />
    </svg>
  );
}

export function HeroSection({ locale, dir, dict }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 55% at 50% -12%, rgba(16, 185, 129, 0.14), rgba(255, 255, 255, 0.03) 45%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 ps-4 pe-4 py-16 sm:ps-6 sm:pe-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
        <div className="flex flex-col items-start text-start lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#121215] ps-3 pe-3.5 py-1.5 text-xs font-medium text-zinc-300">
            <span
              className="size-1.5 shrink-0 rounded-full bg-emerald-400"
              aria-hidden="true"
            />
            <span>{dict.hero.badge}</span>
          </div>

          <h1
            className={cn(
              "mt-6 max-w-[20ch] text-3xl font-semibold text-balance text-zinc-50 sm:text-5xl lg:text-[3.25rem]",
              locale === "fa"
                ? "leading-[1.28]"
                : "leading-[1.08] tracking-tight"
            )}
          >
            {dict.hero.headline}
          </h1>

          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-pretty text-zinc-400 sm:text-lg">
            {dict.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/register`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-zinc-100 ps-5 pe-5 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              <span>{dict.hero.primaryCta}</span>
              <ArrowRight
                className="size-4 shrink-0 rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>

            <Link
              href={`/${locale}#pricing`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/15 bg-[#121215] ps-5 pe-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-900 hover:text-white"
            >
              {dict.hero.secondaryCta}
            </Link>
          </div>

          <div className="mt-10 w-full max-w-lg border-t border-white/10 pt-6">
            <p className="mb-3 text-xs font-medium text-zinc-400">
              {dict.hero.trustLabel}
            </p>
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-300">
              <span className="inline-flex items-center gap-2">
                <TetherMark />
                <span lang="en">USDT</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <UsdcMark />
                <span lang="en">USDC</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <EthereumMark />
                <span lang="en">Ethereum</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <GithubMark />
                <span lang="en">GitHub</span>
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroGlassCard dir={dir} copy={dict.hero.glass} />
        </div>
      </div>
    </section>
  );
}
