import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CryptoBillingPanel } from "@/components/dashboard/crypto-billing-panel";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getCurrentUser } from "@/lib/auth";
import { serializeCryptoInvoice } from "@/lib/crypto-billing";
import { prisma } from "@/lib/db";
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

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect(`/${locale}/login`);
  }

  const rawInvoices = await prisma.cryptoInvoice.findMany({
    where: { userId: currentUser.id },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  const initialInvoices = rawInvoices.map(serializeCryptoInvoice);
  const usagePct =
    currentUser.tokenQuota > 0
      ? Math.min(
          100,
          Math.round((currentUser.tokensUsed / currentUser.tokenQuota) * 100)
        )
      : 0;
  const allowWebhookSimulation = process.env.NODE_ENV !== "production";

  const dict = getDictionary(locale);
  const dir = getDirection(locale);

  return (
    <DashboardShell
      locale={locale}
      dir={dir}
      dict={dict}
      user={{
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
        plan: currentUser.plan,
        usagePct,
      }}
      activeTab="billing"
    >
      <CryptoBillingPanel
        locale={locale}
        dir={dir}
        copy={dict.dashboard.billing}
        planNames={dict.dashboard.shell.plans}
        currentUser={{
          plan: currentUser.plan,
          tokenQuota: currentUser.tokenQuota,
          tokensUsed: currentUser.tokensUsed,
        }}
        initialInvoices={initialInvoices}
        allowWebhookSimulation={allowWebhookSimulation}
      />
    </DashboardShell>
  );
}
