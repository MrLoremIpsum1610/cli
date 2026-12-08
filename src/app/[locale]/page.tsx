import { notFound } from "next/navigation";
import { LocaleSwitcher } from "@/components/locale-switcher";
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
  const activeFont = locale === "fa" ? "Vazirmatn" : "Inter";

  const diagnostics = [
    { key: "Locale", value: locale },
    { key: "Direction", value: dir },
    { key: "Font", value: activeFont },
    { key: "Theme", value: "dark · #09090b" },
  ] as const;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center gap-8 ps-6 pe-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="flex flex-col gap-1.5 text-start">
          <h1 className="text-2xl font-semibold tracking-tight text-balance text-foreground">
            {dict.appName}
          </h1>
          <p className="max-w-[60ch] text-sm text-pretty text-muted">
            {dict.statusSubtitle}
          </p>
        </div>

        <LocaleSwitcher
          currentLocale={locale}
          ariaLabel={dict.switcher.label}
          labels={{
            fa: dict.switcher.fa,
            en: dict.switcher.en,
          }}
        />
      </header>

      <div className="rounded-xl border border-border-subtle bg-surface p-6">
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {diagnostics.map((item) => (
            <div
              key={item.key}
              className="flex flex-col gap-1 border-s-2 border-border-control ps-3 text-start"
            >
              <dt lang="en" className="text-xs font-medium text-muted">
                {item.key}
              </dt>
              <dd
                lang="en"
                dir="ltr"
                className="w-fit font-sans text-sm font-medium text-foreground"
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  );
}
