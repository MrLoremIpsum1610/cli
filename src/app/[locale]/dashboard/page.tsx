import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiKeysPanel } from "@/components/dashboard/api-keys-panel";
import { UsageOverview } from "@/components/dashboard/usage-overview";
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
    title: dict.dashboard.metaTitle,
  };
}

export default async function DashboardPage({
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
    <>
      <UsageOverview locale={locale} dir={dir} copy={dict.dashboard.usage} />
      <ApiKeysPanel locale={locale} dir={dir} copy={dict.dashboard.keys} />
    </>
  );
}
