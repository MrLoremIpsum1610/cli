import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isValidLocale, type Locale } from "@/lib/i18n";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

function matchesRoutePrefix(subPath: string, prefix: string): boolean {
  return subPath === prefix || subPath.startsWith(`${prefix}/`);
}

function redirectToLocalePath(request: NextRequest, pathname: string) {
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = pathname;
  redirectUrl.search = "";
  return NextResponse.redirect(redirectUrl);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const firstSegment = pathname.split("/").filter(Boolean)[0] ?? "";

  if (!isValidLocale(firstSegment)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname =
      pathname === "/" ? `/${defaultLocale}` : `/${defaultLocale}${pathname}`;
    return NextResponse.redirect(redirectUrl);
  }

  const locale: Locale = firstSegment;
  const subPath = pathname.slice(`/${locale}`.length) || "/";

  const isDashboardRoute = matchesRoutePrefix(subPath, "/dashboard");
  const isAdminRoute = matchesRoutePrefix(subPath, "/admin");
  const isAuthRoute =
    matchesRoutePrefix(subPath, "/login") ||
    matchesRoutePrefix(subPath, "/register");

  if (!isDashboardRoute && !isAdminRoute && !isAuthRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if ((isDashboardRoute || isAdminRoute) && !session) {
    return redirectToLocalePath(request, `/${locale}/login`);
  }

  if (isAdminRoute && session && session.role !== "ADMIN") {
    return redirectToLocalePath(request, `/${locale}/dashboard`);
  }

  if (isAuthRoute && session) {
    const destination =
      session.role === "ADMIN" ? `/${locale}/admin` : `/${locale}/dashboard`;
    return redirectToLocalePath(request, destination);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|_next(?:/|$)|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.[^/]+$).*)",
  ],
};
