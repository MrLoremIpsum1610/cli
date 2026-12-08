import { notFound } from "next/navigation";
import { HeroSection } from "@/components/home/hero-section";
import { getDictionary, getDirection, isValidLocale } from "@/lib/i18n";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dir = getDirection(locale);
  const dict = getDictionary(locale);

  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground">
      <HeroSection locale={locale} dir={dir} dict={dict} />
    </main>
  );
}
