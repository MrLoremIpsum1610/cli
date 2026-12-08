export const locales = ["fa", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "fa";

export type Direction = "rtl" | "ltr";

export interface Dictionary {
  appName: string;
  statusSubtitle: string;
  switcher: {
    label: string;
    fa: string;
    en: string;
  };
  nav: {
    ariaLabel: string;
    mobileAriaLabel: string;
    openMenu: string;
    closeMenu: string;
    features: string;
    pricing: string;
    blog: string;
    dashboard: string;
    login: string;
    getStarted: string;
  };
  hero: {
    badge: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustLabel: string;
    glass: {
      windowTitle: string;
      engineStatus: string;
      latencyLabel: string;
      latencyValue: string;
      throughputLabel: string;
      throughputValue: string;
      throughputPercent: number;
      tabs: {
        audit: {
          label: string;
          promptLabel: string;
          prompt: string;
          status: string;
          meta: string;
        };
        pipeline: {
          label: string;
          promptLabel: string;
          prompt: string;
          status: string;
          meta: string;
        };
      };
    };
  };
}

const dictionaries: Record<Locale, Dictionary> = {
  fa: {
    appName: "نکسوس ای‌آی",
    statusSubtitle: "هسته دوزبانه راست‌به‌چپ و رابط کاربری تاریک فعال است.",
    switcher: {
      label: "انتخاب زبان",
      fa: "فارسی",
      en: "English",
    },
    nav: {
      ariaLabel: "ناوبری اصلی",
      mobileAriaLabel: "منوی موبایل",
      openMenu: "باز کردن منو",
      closeMenu: "بستن منو",
      features: "امکانات",
      pricing: "تعرفه",
      blog: "بلاگ",
      dashboard: "داشبورد",
      login: "ورود",
      getStarted: "شروع رایگان",
    },
    hero: {
      badge: "موتور نسخه ۲.۴ · تسویه رمزارز و استقرار لبه",
      headline: "زیرساخت استنتاج هوشمند با تأخیر واقعی زیر ۵۰ میلی‌ثانیه",
      subtitle:
        "تحلیل کد و پایپ‌لاین‌های مدل زبانی را در یک فضای کاری دوزبانه اجرا کنید، توان خروجی توکن را لحظه‌ای ببینید و صورتحساب را آنی با USDT یا USDC تسویه کنید.",
      primaryCta: "ساخت فضای کاری",
      secondaryCta: "مشاهده تعرفه و امکانات",
      trustLabel: "تسویه آنی رمزارز و اکوسیستم توسعه",
      glass: {
        windowTitle: "پیش‌نمایش محیط اجرایی",
        engineStatus: "هسته فعال",
        latencyLabel: "تأخیر P95",
        latencyValue: "42ms",
        throughputLabel: "توان خروجی",
        throughputValue: "1,420 tok/s",
        throughputPercent: 78,
        tabs: {
          audit: {
            label: "تحلیل کد",
            promptLabel: "هدف",
            prompt: "بررسی امضای وب‌هوک POST /api/webhooks/crypto با HMAC-SHA256",
            status: "۰ آسیب‌پذیری بحرانی · تطبیق امن تایید شد",
            meta: "842 توکن · 12.4ms اعتبارسنجی",
          },
          pipeline: {
            label: "پایپ‌لاین API",
            promptLabel: "مسیر",
            prompt: "fa-IR جریان استریم -> مسیریاب لبه -> دفترکل آنی USDT",
            status: "99.98% پایداری · بدون انباشت صف",
            meta: "1,420 tok/s · تراز دقیق نودها",
          },
        },
      },
    },
  },
  en: {
    appName: "NexusAI",
    statusSubtitle: "Bilingual RTL/LTR and dark-first core is active.",
    switcher: {
      label: "Select language",
      fa: "فارسی",
      en: "English",
    },
    nav: {
      ariaLabel: "Primary navigation",
      mobileAriaLabel: "Mobile navigation",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      features: "Features",
      pricing: "Pricing",
      blog: "Blog",
      dashboard: "Dashboard",
      login: "Login",
      getStarted: "Get Started",
    },
    hero: {
      badge: "v2.4 Engine · Crypto & Global Billing",
      headline: "Production AI inference with sub-50ms edge routing",
      subtitle:
        "Run code audits and bilingual LLM pipelines in one RTL/LTR-ready workspace, monitor live token throughput, and settle workspace billing in USDT or USDC.",
      primaryCta: "Launch Workspace",
      secondaryCta: "View Pricing & Specs",
      trustLabel: "Instant settlement & developer ecosystem",
      glass: {
        windowTitle: "Live Runtime Preview",
        engineStatus: "Engine Online",
        latencyLabel: "P95 Latency",
        latencyValue: "42ms",
        throughputLabel: "Throughput",
        throughputValue: "1,420 tok/s",
        throughputPercent: 78,
        tabs: {
          audit: {
            label: "Code Audit",
            promptLabel: "Target",
            prompt: "Verify POST /api/webhooks/crypto HMAC-SHA256 signature guard",
            status: "0 critical leaks · timing-safe check",
            meta: "842 tokens · 12.4ms verify",
          },
          pipeline: {
            label: "API Pipeline",
            promptLabel: "Stream",
            prompt: "bilingual-stream -> edge-router -> instant USDT ledger",
            status: "99.98% uptime · zero queue drift",
            meta: "1,420 tok/s · balanced nodes",
          },
        },
      },
    },
  },
};

/** Type guard confirming a route segment matches a supported locale. */
export function isValidLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Return the writing direction for a validated locale. */
export function getDirection(locale: Locale): Direction {
  return locale === "fa" ? "rtl" : "ltr";
}

/** Retrieve the strictly typed dictionary for a validated locale. */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
