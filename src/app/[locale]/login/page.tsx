import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getDictionary, isValidLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return { title: "NexusAI" };
  }

  const dict = getDictionary(locale);
  return {
    title: dict.auth.login.pageTitle,
  };
}

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);

  return (
    <AuthShell
      locale={locale}
      headingId="login-heading"
      brandLabel={`${dict.appName} · ${dict.auth.brandTagline}`}
      heading={dict.auth.login.heading}
      subtitle={dict.auth.login.subtitle}
      switchPrompt={dict.auth.login.switchPrompt}
      switchCta={dict.auth.login.switchCta}
      switchHref={`/${locale}/register`}
    >
      <LoginForm locale={locale} dict={dict} />
    </AuthShell>
  );
}
