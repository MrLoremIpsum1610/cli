import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ApiKeysPanel } from "@/components/dashboard/api-keys-panel";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { UsageOverview } from "@/components/dashboard/usage-overview";
import { getCurrentUser } from "@/lib/auth";
import {
  getUserDashboardOverview,
  SAFE_API_KEY_SELECT,
  serializeApiKey,
} from "@/lib/crypto-billing";
import { getDictionary, getDirection, isValidLocale } from "@/lib/i18n";
import { prisma } from "@/lib/db";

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

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect(`/${locale}/login`);
  }

  const [overview, rawKeys] = await Promise.all([
    getUserDashboardOverview(currentUser.id),
    prisma.apiKey.findMany({
      where: { userId: currentUser.id },
      select: SAFE_API_KEY_SELECT,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!overview) {
    redirect(`/${locale}/login`);
  }

  const dict = getDictionary(locale);
  const dir = getDirection(locale);
  const serializedKeys = rawKeys.map(serializeApiKey);

  return (
    <DashboardShell
      locale={locale}
      dir={dir}
      dict={dict}
      user={{
        name: overview.user.name,
        email: overview.user.email,
        role: overview.user.role,
        plan: overview.user.plan,
        usagePct: overview.user.usagePct,
      }}
      activeTab="overview"
    >
      <UsageOverview
        locale={locale}
        dir={dir}
        copy={dict.dashboard.usage}
        overview={overview}
      />

      <ApiKeysPanel
        locale={locale}
        dir={dir}
        copy={dict.dashboard.keys}
        initialKeys={serializedKeys}
      />
    </DashboardShell>
  );
}
