import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminOverview } from "@/lib/admin-metrics";
import { getCurrentUser } from "@/lib/auth";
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
    title: dict.admin.pageTitle,
  };
}

export default async function AdminPage({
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
  if (currentUser.role !== "ADMIN") {
    redirect(`/${locale}/dashboard`);
  }

  const overview = await getAdminOverview();
  const dict = getDictionary(locale);
  const dir = getDirection(locale);

  return (
    <AdminShell
      locale={locale}
      dir={dir}
      dict={dict}
      currentUserId={currentUser.id}
      currentUserName={currentUser.name}
      overview={overview}
    />
  );
}
