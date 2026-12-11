import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CryptoBillingPanel } from "@/components/dashboard/crypto-billing-panel";
import { getDictionary, getDirection, isValidLocale } from "@/lib/i18n";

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
    title: dict.dashboard.billing.metaTitle,
  };
}

export default async function BillingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const dir = getDirection(locale);

  return (
    <CryptoBillingPanel
      locale={locale}
      dir={dir}
      copy={dict.dashboard.billing}
      planNames={dict.dashboard.shell.plans}
    />
  );
}
