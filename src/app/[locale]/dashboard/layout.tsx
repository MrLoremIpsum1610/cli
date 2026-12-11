import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardWorkspaceProvider } from "@/components/dashboard/dashboard-workspace-context";
import { getCurrentUser } from "@/lib/auth";
import { getUserWorkspaceBundle } from "@/lib/crypto-billing";
import { getDictionary, getDirection, isValidLocale } from "@/lib/i18n";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: ReactNode;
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

  const bundle = await getUserWorkspaceBundle(currentUser);
  const allowWebhookSimulation = process.env.NODE_ENV !== "production";
  const dict = getDictionary(locale);
  const dir = getDirection(locale);

  return (
    <DashboardWorkspaceProvider
      initialOverview={bundle.overview}
      initialKeys={bundle.keys}
      initialInvoices={bundle.invoices}
      allowWebhookSimulation={allowWebhookSimulation}
    >
      <DashboardShell locale={locale} dir={dir} dict={dict}>
        {children}
      </DashboardShell>
    </DashboardWorkspaceProvider>
  );
}
