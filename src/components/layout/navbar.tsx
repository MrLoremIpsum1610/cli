"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { LocaleSwitcher } from "@/components/locale-switcher";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface NavbarUser {
  name: string;
  role: "USER" | "ADMIN";
}

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
  user?: NavbarUser | null;
}

function BrandMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-6 shrink-0 text-zinc-100"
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

export function Navbar({ locale, dict, user = null }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const mobileMenuId = useId();
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        toast.error(dict.nav.logoutError);
        return;
      }

      setMobileOpen(false);
      const isProtectedRoute =
        pathname === `/${locale}/dashboard` ||
        pathname.startsWith(`/${locale}/dashboard/`) ||
        pathname === `/${locale}/admin` ||
        pathname.startsWith(`/${locale}/admin/`);

      if (isProtectedRoute) {
        router.push(`/${locale}/login`);
      }
      router.refresh();
    } catch {
      toast.error(dict.nav.logoutError);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const navLinks = [
    { href: `/${locale}#features`, label: dict.nav.features, isAnchor: true },
    { href: `/${locale}#pricing`, label: dict.nav.pricing, isAnchor: true },
    { href: `/${locale}/blog`, label: dict.nav.blog, isAnchor: false },
    { href: `/${locale}/dashboard`, label: dict.nav.dashboard, isAnchor: false },
  ] as const;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#09090b]/95">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 ps-4 pe-4 sm:ps-6 sm:pe-6">
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg ps-1 pe-1 text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-90"
        >
          <BrandMark />
          <span>{dict.appName}</span>
        </Link>

        <nav
          aria-label={dict.nav.ariaLabel}
          className="hidden items-center gap-2 md:flex lg:gap-4"
        >
          {navLinks.map((item) => {
            const isActive =
              !item.isAnchor &&
              (pathname === item.href || pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center rounded-lg ps-2.5 pe-2.5 whitespace-nowrap text-sm font-medium transition-colors",
                  isActive
                    ? "text-zinc-50"
                    : "text-zinc-400 hover:text-zinc-100"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-3">
          <LocaleSwitcher
            currentLocale={locale}
            ariaLabel={dict.switcher.label}
            labels={{ fa: dict.switcher.fa, en: dict.switcher.en }}
          />
          {user ? (
            <>
              <span className="hidden max-w-[9rem] truncate ps-1 pe-1 text-xs font-medium text-zinc-400 xl:inline">
                {user.name}
              </span>
              {user.role === "ADMIN" ? (
                <Link
                  href={`/${locale}/admin`}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-white/10 bg-[#121215] ps-3.5 pe-3.5 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white"
                >
                  {dict.nav.admin}
                </Link>
              ) : null}
              <Link
                href={`/${locale}/dashboard`}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-zinc-100 ps-4 pe-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                {dict.nav.dashboard}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 ps-3.5 pe-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  {isLoggingOut ? dict.nav.loggingOut : dict.nav.logout}
                </span>
              </button>
            </>
          ) : (
            <>
              <Link
                href={`/${locale}/login`}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg ps-3.5 pe-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                {dict.nav.login}
              </Link>
              <Link
                href={`/${locale}/register`}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-zinc-100 ps-4 pe-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                {dict.nav.getStarted}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls={mobileMenuId}
          aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
          className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#121215] ps-3 pe-3 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white md:hidden"
        >
          {mobileOpen ? (
            <X className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <Menu className="size-4 shrink-0" aria-hidden="true" />
          )}
          <span>{dict.nav.menuLabel}</span>
        </button>
      </div>

      {mobileOpen ? (
        <div
          id={mobileMenuId}
          className="border-t border-white/10 bg-[#09090b] ps-4 pe-4 pb-5 pt-3 md:hidden"
        >
          <nav
            aria-label={dict.nav.mobileAriaLabel}
            className="flex flex-col gap-1"
          >
            {navLinks.map((item) => {
              const isActive =
                !item.isAnchor &&
                (pathname === item.href || pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center rounded-lg ps-3 pe-3 py-2 text-start text-sm font-medium transition-colors",
                    isActive
                      ? "bg-white/10 text-zinc-50"
                      : "text-zinc-300 hover:bg-white/5 hover:text-zinc-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between gap-3">
              <LocaleSwitcher
                currentLocale={locale}
                ariaLabel={dict.switcher.label}
                labels={{ fa: dict.switcher.fa, en: dict.switcher.en }}
              />
              {user ? (
                <span className="max-w-[11rem] truncate text-xs font-medium text-zinc-300">
                  {user.name}
                </span>
              ) : null}
            </div>
            {user ? (
              <div className="flex flex-col gap-2">
                <div
                  className={cn(
                    "grid gap-2.5",
                    user.role === "ADMIN" ? "grid-cols-2" : "grid-cols-1"
                  )}
                >
                  <Link
                    href={`/${locale}/dashboard`}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-zinc-100 ps-3 pe-3 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
                  >
                    {dict.nav.dashboard}
                  </Link>
                  {user.role === "ADMIN" ? (
                    <Link
                      href={`/${locale}/admin`}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#121215] ps-3 pe-3 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white"
                    >
                      {dict.nav.admin}
                    </Link>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#121215] ps-3 pe-3 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut className="size-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isLoggingOut ? dict.nav.loggingOut : dict.nav.logout}
                  </span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href={`/${locale}/login`}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#121215] ps-3 pe-3 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white"
                >
                  {dict.nav.login}
                </Link>
                <Link
                  href={`/${locale}/register`}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-zinc-100 ps-3 pe-3 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  {dict.nav.getStarted}
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
