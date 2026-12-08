import Link from "next/link";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

function FooterBrandMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-5 shrink-0 text-zinc-100"
    >
      <path
        d="M12 2.75L20 7.37V16.63L12 21.25L4 16.63V7.37L12 2.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.25L16.1 12L12 16.75L7.9 12L12 7.25Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#09090b]">
      <div className="mx-auto w-full max-w-7xl ps-4 pe-4 py-12 sm:ps-6 sm:pe-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="flex flex-col items-start gap-4 text-start md:col-span-5">
            <Link
              href={`/${locale}`}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-zinc-100"
            >
              <FooterBrandMark />
              <span>{dict.appName}</span>
            </Link>
            <p className="max-w-[38ch] text-sm leading-relaxed text-zinc-400">
              {dict.footer.tagline}
            </p>
            <LocaleSwitcher
              currentLocale={locale}
              ariaLabel={dict.switcher.label}
              labels={{ fa: dict.switcher.fa, en: dict.switcher.en }}
            />
          </div>

          <nav
            aria-label={dict.footer.productTitle}
            className="flex flex-col gap-2 text-start md:col-span-3"
          >
            <p className="text-xs font-semibold text-zinc-200">
              {dict.footer.productTitle}
            </p>
            <ul className="flex flex-col gap-1 text-sm text-zinc-400">
              <li>
                <Link
                  href={`/${locale}#features`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.features}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}#pricing`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.pricing}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/dashboard`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.dashboard}
                </Link>
              </li>
            </ul>
          </nav>

          <nav
            aria-label={dict.footer.resourcesTitle}
            className="flex flex-col gap-2 text-start md:col-span-4"
          >
            <p className="text-xs font-semibold text-zinc-200">
              {dict.footer.resourcesTitle}
            </p>
            <ul className="flex flex-col gap-1 text-sm text-zinc-400">
              <li>
                <Link
                  href={`/${locale}/blog`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.blog}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/login`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.login}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/register`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.getStarted}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-400">
          <p>{dict.footer.copyright}</p>
          <p>
            {splitBidiRuns(dict.footer.settlementNote).map((part, idx) =>
              part.isLtr ? (
                <bdi key={idx} dir="ltr" className="inline-block tabular-nums">
                  {part.value}
                </bdi>
              ) : (
                part.value
              )
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
