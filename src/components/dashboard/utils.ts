import type { Locale } from "@/lib/i18n";

export async function copyToClipboard(value: string): Promise<boolean> {
  let succeeded = false;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      succeeded = true;
    }
  } catch {
    succeeded = false;
  }

  if (!succeeded) {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      succeeded = document.execCommand("copy");
      document.body.removeChild(textarea);
    } catch {
      succeeded = false;
    }
  }

  return succeeded;
}

export function formatDashboardDate(
  locale: Locale,
  isoOrDate: string,
  variant: "short" | "full" = "full"
): string {
  const normalized = isoOrDate.includes("T")
    ? isoOrDate
    : `${isoOrDate}T00:00:00Z`;
  const date = new Date(normalized);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";

  return new Intl.DateTimeFormat(tag, {
    ...(variant === "full" ? { year: "numeric" as const } : {}),
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
