import type { Metadata, Viewport } from "next";
import { Inter, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import { Navbar, type NavbarUser } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getCurrentUser } from "@/lib/auth";
import {
  getDictionary,
  getDirection,
  isValidLocale,
  locales,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";
import "../globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#09090b",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return {
      title: "NexusAI",
    };
  }

  const dict = getDictionary(locale);

  return {
    title: dict.appName,
    description: dict.statusSubtitle,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dir = getDirection(locale);
  const dict = getDictionary(locale);

  let navUser: NavbarUser | null = null;
  try {
    const currentUser = await getCurrentUser();
    if (currentUser) {
      navUser = {
        name: currentUser.name,
        role: currentUser.role === "ADMIN" ? "ADMIN" : "USER",
      };
    }
  } catch {
    navUser = null;
  }

  return (
    <html
      lang={locale}
      dir={dir}
      className={cn(vazirmatn.variable, inter.variable, "dark")}
    >
      <body className="min-h-dvh bg-canvas font-sans text-foreground antialiased">
        <Navbar locale={locale} dict={dict} user={navUser} />
        {children}
        <Footer locale={locale} dict={dict} />
        <Toaster theme="dark" dir={dir} position="bottom-center" />
      </body>
    </html>
  );
}
