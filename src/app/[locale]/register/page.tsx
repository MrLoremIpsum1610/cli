import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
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
    title: dict.auth.register.pageTitle,
  };
}

export default async function RegisterPage({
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
      headingId="register-heading"
      brandLabel={`${dict.appName} · ${dict.auth.brandTagline}`}
      heading={dict.auth.register.heading}
      subtitle={dict.auth.register.subtitle}
      switchPrompt={dict.auth.register.switchPrompt}
      switchCta={dict.auth.register.switchCta}
      switchHref={`/${locale}/login`}
    >
      <RegisterForm locale={locale} dict={dict} />
    </AuthShell>
  );
}
