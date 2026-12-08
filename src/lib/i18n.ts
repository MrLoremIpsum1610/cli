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
  features: {
    eyebrow: string;
    title: string;
    subtitle: string;
    workflow: {
      title: string;
      description: string;
      steps: readonly string[];
      activeStage: string;
      traceLine: string;
      traceBadge: string;
    };
    latency: {
      title: string;
      description: string;
      statValue: string;
      statLabel: string;
      regions: readonly { name: string; ms: string; width: number }[];
    };
    rbac: {
      title: string;
      description: string;
      roles: readonly { role: string; scope: string; badge: string }[];
    };
    checkout: {
      title: string;
      description: string;
      diffTitle: string;
      rtlLabel: string;
      ltrLabel: string;
      invoiceTitle: string;
      invoiceId: string;
      amount: string;
      network: string;
      confirmations: string;
      status: string;
    };
  };
  pricing: {
    eyebrow: string;
    title: string;
    subtitle: string;
    paymentBadge: string;
    monthly: string;
    annual: string;
    saveBadge: string;
    perMonth: string;
    billedAnnually: string;
    popularBadge: string;
    cta: string;
    tiers: readonly {
      id: string;
      name: string;
      description: string;
      monthlyPrice: string;
      annualPrice: string;
      highlighted?: boolean;
      features: readonly string[];
    }[];
  };
  footer: {
    tagline: string;
    productTitle: string;
    resourcesTitle: string;
    copyright: string;
    settlementNote: string;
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
    features: {
      eyebrow: "معماری هسته",
      title: "ساخته‌شده برای استنتاج سریع و تسویه بدون مرز",
      subtitle:
        "چهار لایه کلیدی پلتفرم از مسیریابی دوزبانه تا دفترکل آنی رمزارز در یک زیرساخت یکپارچه.",
      workflow: {
        title: "خط لوله استنتاج و تسویه آنی",
        description:
          "هر درخواست پس از مسیریابی به نزدیک‌ترین نود، خروجی را امضا کرده و مصرف توکن را آنی ثبت می‌کند.",
        steps: ["درخواست", "مسیریابی", "تایید", "تسویه"],
        activeStage: "مرحله ۳ از ۴ · اعتبارسنجی رمزنگاری",
        traceLine: "POST /v1/infer · region=eu-central · sig=ok",
        traceBadge: "38ms",
      },
      latency: {
        title: "تأخیر لبه در مناطق کلیدی",
        description: "توزیع هوشمند ترافیک برای پاسخ‌گویی یکنواخت در زمان اوج بار.",
        statValue: "99.98%",
        statLabel: "پایداری شبکه در ۳۰ روز گذشته",
        regions: [
          { name: "EU-Central", ms: "24ms", width: 38 },
          { name: "US-East", ms: "31ms", width: 52 },
          { name: "ME-Edge", ms: "38ms", width: 64 },
          { name: "AP-South", ms: "44ms", width: 74 },
        ],
      },
      rbac: {
        title: "کنترل دسترسی و کلیدهای API",
        description: "تفکیک دقیق اختیارات تیم فنی، تحلیلگر و بخش مالی در سطح پروژه.",
        roles: [
          { role: "Admin", scope: "مدیریت کلیدها و تنظیمات امنیتی", badge: "Full" },
          { role: "Engineer", scope: "اجرای پایپ‌لاین و لاگ استنتاج", badge: "Scoped" },
          { role: "Billing", scope: "مشاهده دفترکل USDT و فاکتورها", badge: "Read" },
        ],
      },
      checkout: {
        title: "همگام‌سازی RTL/LTR و پرداخت رمزارز",
        description:
          "رابط کاربری دوزبانه واقعی در کنار درگاه پرداخت آنی تتر و USDC با تأیید خودکار شبکه.",
        diffTitle: "تطبیق خودکار چیدمان",
        rtlLabel: "fa · dir=\"rtl\" · Vazirmatn",
        ltrLabel: "en · dir=\"ltr\" · Inter",
        invoiceTitle: "صورتحساب آنی پلن Pro",
        invoiceId: "#NX-4092",
        amount: "49.00 USDT",
        network: "TRC-20 / ERC-20",
        confirmations: "تأیید شبکه: 2/2",
        status: "پرداخت تایید شد",
      },
    },
    pricing: {
      eyebrow: "تعرفه شفاف",
      title: "شروع رایگان، ارتقا متناسب با مقیاس ترافیک",
      subtitle: "پرداخت با کارت بانکی بین‌المللی یا تسویه آنی با رمزارز بدون کارمزد پنهان.",
      paymentBadge: "پشتیبانی از کارت بانکی + USDT / USDC",
      monthly: "ماهانه",
      annual: "سالانه",
      saveBadge: "۲۰٪ صرفه‌جویی",
      perMonth: "/ ماه",
      billedAnnually: "پرداخت سالانه",
      popularBadge: "محبوب‌ترین",
      cta: "شروع با این پلن",
      tiers: [
        {
          id: "starter",
          name: "شروع (Starter)",
          description: "مناسب نمونه‌سازی و تست پایپ‌لاین‌های اولیه.",
          monthlyPrice: "$0",
          annualPrice: "$0",
          features: [
            "۱۰۰ هزار توکن ماهانه",
            "دسترسی API دوزبانه FA/EN",
            "محدودیت ۲ کلید API فعال",
            "پشتیبانی انجمن توسعه‌دهندگان",
          ],
        },
        {
          id: "pro",
          name: "حرفه‌ای (Pro)",
          description: "برای تیم‌های محصول و سرویس‌های عملیاتی پرترافیک.",
          monthlyPrice: "$49",
          annualPrice: "$39",
          highlighted: true,
          features: [
            "۵ میلیون توکن ماهانه",
            "مسیریابی لبه زیر ۵۰ میلی‌ثانیه",
            "تسویه آنی USDT / USDC و کارت",
            "وب‌هوک امضاشده و اولویت صف",
          ],
        },
        {
          id: "enterprise",
          name: "سازمانی (Enterprise)",
          description: "ظرفیت اختصاصی، SLA قراردادی و کنترل دسترسی پیشرفته.",
          monthlyPrice: "$199",
          annualPrice: "$159",
          features: [
            "صندلی نامحدود و RBAC کامل",
            "کلاستر استنتاج اختصاصی",
            "تضمین پایداری 99.99% SLA",
            "فاکتور رسمی و تسویه چندامضایی",
          ],
        },
      ],
    },
    footer: {
      tagline: "پلتفرم استنتاج هوشمند دوزبانه با تسویه آنی رمزارز.",
      productTitle: "محصول",
      resourcesTitle: "دسترسی و منابع",
      copyright: "© ۲۰۲۶ نکسوس ای‌آی. تمامی حقوق محفوظ است.",
      settlementNote: "پرداخت با کارت بانکی و USDT / USDC",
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
    features: {
      eyebrow: "Core Architecture",
      title: "Built for low-latency inference and borderless billing",
      subtitle:
        "Four foundational layers connecting bilingual routing, access control, and instant stablecoin settlement.",
      workflow: {
        title: "End-to-End Inference & Settlement Flow",
        description:
          "Every request routes to the nearest edge node, verifies signatures, and settles token usage in real time.",
        steps: ["Prompt", "Route", "Verify", "Settle"],
        activeStage: "Step 3 of 4 · Cryptographic Attestation",
        traceLine: "POST /v1/infer · region=eu-central · sig=ok",
        traceBadge: "38ms",
      },
      latency: {
        title: "Regional Edge Latency",
        description: "Adaptive routing keeps tail latency flat under burst workloads.",
        statValue: "99.98%",
        statLabel: "Measured uptime over the last 30 days",
        regions: [
          { name: "EU-Central", ms: "24ms", width: 38 },
          { name: "US-East", ms: "31ms", width: 52 },
          { name: "ME-Edge", ms: "38ms", width: 64 },
          { name: "AP-South", ms: "44ms", width: 74 },
        ],
      },
      rbac: {
        title: "Role-Based Access & Scoped Keys",
        description: "Granular permission boundaries across engineering and finance teams.",
        roles: [
          { role: "Admin", scope: "Key rotation & security policy", badge: "Full" },
          { role: "Engineer", scope: "Inference routes & runtime logs", badge: "Scoped" },
          { role: "Billing", scope: "USDT ledger & invoice exports", badge: "Read" },
        ],
      },
      checkout: {
        title: "Bilingual RTL/LTR & Instant Crypto Checkout",
        description:
          "Native layout mirroring paired with automated USDT and USDC on-chain confirmation.",
        diffTitle: "Bidirectional Layout Sync",
        rtlLabel: "fa · dir=\"rtl\" · Vazirmatn",
        ltrLabel: "en · dir=\"ltr\" · Inter",
        invoiceTitle: "Instant Pro Plan Checkout",
        invoiceId: "#NX-4092",
        amount: "49.00 USDT",
        network: "TRC-20 / ERC-20",
        confirmations: "Confirmations: 2/2",
        status: "Confirmed",
      },
    },
    pricing: {
      eyebrow: "Transparent Pricing",
      title: "Start free, scale cleanly with predictable billing",
      subtitle: "Pay by card or settle instantly with stablecoins without hidden markups.",
      paymentBadge: "Supports Card + USDT / USDC Billing",
      monthly: "Monthly",
      annual: "Annual",
      saveBadge: "Save 20%",
      perMonth: "/ mo",
      billedAnnually: "Billed annually",
      popularBadge: "Most Popular",
      cta: "Get Started",
      tiers: [
        {
          id: "starter",
          name: "Starter",
          description: "Ideal for prototyping prompts and testing edge routes.",
          monthlyPrice: "$0",
          annualPrice: "$0",
          features: [
            "100K tokens per month",
            "Bilingual FA/EN API access",
            "Up to 2 scoped API keys",
            "Community Discord support",
          ],
        },
        {
          id: "pro",
          name: "Pro",
          description: "For shipping production apps with predictable low latency.",
          monthlyPrice: "$49",
          annualPrice: "$39",
          highlighted: true,
          features: [
            "5M tokens per month",
            "Sub-50ms edge routing",
            "Instant USDT / USDC & Card billing",
            "Signed webhooks & priority queue",
          ],
        },
        {
          id: "enterprise",
          name: "Enterprise",
          description: "Dedicated capacity, custom SLAs, and strict governance.",
          monthlyPrice: "$199",
          annualPrice: "$159",
          features: [
            "Unlimited seats & full RBAC",
            "Dedicated GPU inference pools",
            "99.99% uptime SLA guarantee",
            "Custom invoicing & multi-sig settlement",
          ],
        },
      ],
    },
    footer: {
      tagline: "Bilingual AI inference platform with instant crypto billing.",
      productTitle: "Product",
      resourcesTitle: "Resources",
      copyright: "© 2026 NexusAI. All rights reserved.",
      settlementNote: "Card & USDT / USDC supported",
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
