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
    menuLabel: string;
    features: string;
    pricing: string;
    blog: string;
    dashboard: string;
    admin: string;
    login: string;
    getStarted: string;
    logout: string;
    loggingOut: string;
    logoutError: string;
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
      latencyMetric: string;
      latencyValue: string;
      throughputLabel: string;
      throughputValue: string;
      throughputPercent: number;
      tabs: {
        audit: {
          label: string;
          promptLabel: string;
          promptParts: readonly { text: string; dir?: "ltr"; mono?: boolean }[];
          status: string;
          metaParts: readonly { text: string; dir?: "ltr"; mono?: boolean }[];
        };
        pipeline: {
          label: string;
          promptLabel: string;
          promptParts: readonly { text: string; dir?: "ltr"; mono?: boolean }[];
          status: string;
          metaParts: readonly { text: string; dir?: "ltr"; mono?: boolean }[];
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
      rtlName: string;
      rtlCode: string;
      ltrName: string;
      ltrCode: string;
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
      isFree?: boolean;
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
  auth: {
    brandTagline: string;
    login: {
      pageTitle: string;
      heading: string;
      subtitle: string;
      submit: string;
      submitting: string;
      successToast: string;
      switchPrompt: string;
      switchCta: string;
    };
    register: {
      pageTitle: string;
      heading: string;
      subtitle: string;
      submit: string;
      submitting: string;
      successToast: string;
      switchPrompt: string;
      switchCta: string;
    };
    fields: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      passwordLabel: string;
      passwordLoginPlaceholder: string;
      passwordRegisterPlaceholder: string;
      passwordHint: string;
      showPassword: string;
      hidePassword: string;
    };
    errors: {
      nameRequired: string;
      nameTooShort: string;
      nameTooLong: string;
      emailInvalid: string;
      emailTooLong: string;
      passwordRequired: string;
      passwordTooShort: string;
      passwordTooLong: string;
      invalidCredentials: string;
      emailExists: string;
      validationFailed: string;
      networkError: string;
      genericError: string;
    };
  };
}

const dictionaries: Record<Locale, Dictionary> = {
  fa: {
    appName: "نکسوس ای‌آی",
    statusSubtitle: "پلتفرم دوزبانه اجرای مدل‌های هوش مصنوعی با تسویه رمزارزی USDT و USDC.",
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
      menuLabel: "منو",
      features: "امکانات",
      pricing: "تعرفه",
      blog: "بلاگ",
      dashboard: "داشبورد",
      admin: "مدیریت",
      login: "ورود",
      getStarted: "ایجاد حساب",
      logout: "خروج",
      loggingOut: "در حال خروج...",
      logoutError: "خروج از حساب انجام نشد. دوباره تلاش کنید.",
    },
    hero: {
      badge: "پلتفرم دوزبانه API و تسویه رمزارز",
      headline: "اجرای مدل‌های هوش مصنوعی با تسویه آنی رمزارز",
      subtitle:
        "بررسی کد و پایپ‌لاین‌های مدل زبانی را در یک پنل دوزبانه اجرا کنید، مصرف توکن را لحظه‌ای ببینید و صورتحساب را با USDT یا USDC بپردازید.",
      primaryCta: "ساخت فضای کاری",
      secondaryCta: "مشاهده تعرفه‌ها",
      trustLabel: "شبکه‌های پرداخت و اکوسیستم توسعه",
      glass: {
        windowTitle: "پیش‌نمایش نمونه محیط اجرا",
        engineStatus: "محیط آزمایشی فعال",
        latencyLabel: "تأخیر نمونه",
        latencyMetric: "P95",
        latencyValue: "42ms",
        throughputLabel: "توان پردازش نمونه",
        throughputValue: "1,420 tok/s",
        throughputPercent: 78,
        tabs: {
          audit: {
            label: "بررسی کد",
            promptLabel: "درخواست نمونه",
            promptParts: [
              { text: "بررسی امضای وب‌هوک " },
              { text: "POST /api/webhooks/crypto", dir: "ltr", mono: true },
              { text: " با الگوریتم " },
              { text: "HMAC-SHA256", dir: "ltr", mono: true },
            ],
            status: "۰ آسیب‌پذیری بحرانی · بررسی امن امضا تایید شد",
            metaParts: [
              { text: "842", dir: "ltr", mono: true },
              { text: " توکن · زمان تایید " },
              { text: "12.4ms", dir: "ltr", mono: true },
            ],
          },
          pipeline: {
            label: "مسیر API",
            promptLabel: "جریان نمونه",
            promptParts: [
              { text: "پردازش استریم " },
              { text: "fa-IR", dir: "ltr", mono: true },
              { text: " روی سرورهای منطقه‌ای و ثبت در کیف‌پول " },
              { text: "USDT", dir: "ltr", mono: true },
            ],
            status: "شبیه‌سازی پایداری · بدون صف انتظار",
            metaParts: [
              { text: "1,420 tok/s", dir: "ltr", mono: true },
              { text: " · توزیع متوازن سرورها" },
            ],
          },
        },
      },
    },
    features: {
      eyebrow: "ساختار پلتفرم",
      title: "مسیریابی سریع درخواست‌ها و تسویه مستقیم رمزارزی",
      subtitle:
        "چهار بخش اصلی از اجرای پایپ‌لاین‌های دوزبانه تا مدیریت دسترسی تیم و پرداخت با استیبل‌کوین در یک پنل متمرکز.",
      workflow: {
        title: "چرخه اجرای درخواست تا تسویه",
        description:
          "هر درخواست به نزدیک‌ترین سرور ارسال می‌شود، امضای خروجی بررسی شده و مصرف توکن آنی ثبت می‌گردد.",
        steps: ["درخواست", "مسیریابی", "تایید", "تسویه"],
        activeStage: "مرحله ۳ از ۴ · تایید امضای رمزنگاری",
        traceLine: "POST /v1/infer · region=eu-central · sig=ok",
        traceBadge: "38ms",
      },
      latency: {
        title: "زمان پاسخ‌گویی در مناطق مختلف",
        description: "توزیع خودکار بار بین سرورها برای حفظ سرعت یکنواخت در زمان اوج مصرف.",
        statValue: "۴ منطقه",
        statLabel: "مقادیر نمونه پروفایل مسیریابی",
        regions: [
          { name: "EU-Central", ms: "24ms", width: 38 },
          { name: "US-East", ms: "31ms", width: 52 },
          { name: "ME-Edge", ms: "38ms", width: 64 },
          { name: "AP-South", ms: "44ms", width: 74 },
        ],
      },
      rbac: {
        title: "کنترل دسترسی و کلیدهای API",
        description: "تعیین دقیق سطح دسترسی اعضای فنی، تحلیلگر و بخش مالی در هر پروژه.",
        roles: [
          { role: "Admin", scope: "مدیریت کلیدها و تنظیمات امنیتی", badge: "Full" },
          { role: "Engineer", scope: "اجرای پایپ‌لاین و مشاهده لاگ‌ها", badge: "Scoped" },
          { role: "Billing", scope: "مشاهده تراکنش‌های USDT و فاکتورها", badge: "Read" },
        ],
      },
      checkout: {
        title: "چیدمان دوزبانه و پرداخت آنی رمزارز",
        description:
          "پشتیبانی کامل از رابط راست‌به‌چپ فارسی همراه با درگاه تسویه مستقیم تتر و USDC.",
        diffTitle: "تطبیق خودکار جهت صفحه",
        rtlName: "فارسی (راست‌به‌چپ):",
        rtlCode: "dir=\"rtl\" · Vazirmatn",
        ltrName: "انگلیسی (چپ‌به‌راست):",
        ltrCode: "dir=\"ltr\" · Inter",
        invoiceTitle: "نمونه فاکتور پلن Pro",
        invoiceId: "#NX-4092",
        amount: "49.00 USDT",
        network: "TRC-20 / ERC-20",
        confirmations: "تأیید شبکه: 2/2",
        status: "تاییدشده",
      },
    },
    pricing: {
      eyebrow: "تعرفه‌ها",
      title: "با پلن رایگان شروع کنید و همگام با رشد پروژه ارتقا دهید",
      subtitle: "امکان پرداخت با کارت بانکی بین‌المللی یا تسویه آنی رمزارز بدون کارمزد پنهان.",
      paymentBadge: "پرداخت با کارت بانکی + USDT و USDC",
      monthly: "ماهانه",
      annual: "سالانه",
      saveBadge: "۲۰٪ تخفیف",
      perMonth: "/ ماه",
      billedAnnually: "پرداخت سالانه",
      popularBadge: "پیشنهادی",
      cta: "انتخاب پلن",
      tiers: [
        {
          id: "starter",
          name: "پایه",
          description: "مناسب نمونه‌سازی اولیه و تست کلیدهای API.",
          monthlyPrice: "$0",
          annualPrice: "$0",
          isFree: true,
          features: [
            "۱۰۰ هزار توکن ماهانه",
            "دسترسی کامل API دوزبانه FA/EN",
            "حداکثر ۲ کلید API فعال",
            "مستندات فنی و پشتیبانی تیکتی پایه",
          ],
        },
        {
          id: "pro",
          name: "حرفه‌ای",
          description: "مناسب تیم‌های محصول و سرویس‌های پرترافیک.",
          monthlyPrice: "$49",
          annualPrice: "$39",
          highlighted: true,
          features: [
            "۵ میلیون توکن ماهانه",
            "مسیریابی کم‌تأخیر در سرورهای منطقه‌ای",
            "تسویه آنی با USDT، USDC و کارت",
            "ارسال وب‌هوک امضاشده و اولویت پردازش",
          ],
        },
        {
          id: "enterprise",
          name: "سازمانی",
          description: "ظرفیت اختصاصی، قرارداد سطح سرویس و مدیریت دسترسی پیشرفته.",
          monthlyPrice: "$199",
          annualPrice: "$159",
          features: [
            "اعضای تیم نامحدود و RBAC کامل",
            "سرورهای پردازشی اختصاصی",
            "توافق‌نامه سطح سرویس (SLA) سفارشی",
            "صدور فاکتور رسمی و تسویه چندامضایی",
          ],
        },
      ],
    },
    footer: {
      tagline: "پلتفرم دوزبانه اجرای مدل‌های هوش مصنوعی با پرداخت رمزارزی.",
      productTitle: "محصول",
      resourcesTitle: "منابع و حساب کاربری",
      copyright: "© ۲۰۲۶ نکسوس ای‌آی. تمامی حقوق محفوظ است.",
      settlementNote: "پشتیبانی از کارت بانکی، USDT و USDC",
    },
    auth: {
      brandTagline: "پنل API و تسویه رمزارز",
      login: {
        pageTitle: "ورود به حساب | نکسوس ای‌آی",
        heading: "ورود به حساب کاربری",
        subtitle: "برای مدیریت کلیدهای API و بررسی مصرف توکن وارد شوید.",
        submit: "ورود به پنل",
        submitting: "در حال بررسی...",
        successToast: "ورود با موفقیت انجام شد.",
        switchPrompt: "هنوز حساب کاربری ندارید؟",
        switchCta: "ساخت حساب جدید",
      },
      register: {
        pageTitle: "ساخت حساب | نکسوس ای‌آی",
        heading: "ایجاد حساب کاربری",
        subtitle: "حساب خود را بسازید تا دسترسی API و صورتحساب رمزارزی فعال شود.",
        submit: "ساخت حساب",
        submitting: "در حال ثبت اطلاعات...",
        successToast: "حساب شما ساخته شد و وارد پنل شدید.",
        switchPrompt: "پیش‌تر ثبت‌نام کرده‌اید؟",
        switchCta: "ورود به حساب",
      },
      fields: {
        nameLabel: "نام و نام خانوادگی",
        namePlaceholder: "نام کامل شما",
        emailLabel: "ایمیل",
        emailPlaceholder: "name@company.com",
        passwordLabel: "رمز عبور",
        passwordLoginPlaceholder: "رمز عبور خود را وارد کنید",
        passwordRegisterPlaceholder: "حداقل ۸ کاراکتر",
        passwordHint: "حداقل ۸ کاراکتر وارد کنید.",
        showPassword: "نمایش رمز عبور",
        hidePassword: "پنهان کردن رمز عبور",
      },
      errors: {
        nameRequired: "وارد کردن نام الزامی است.",
        nameTooShort: "نام باید دست‌کم ۲ کاراکتر باشد.",
        nameTooLong: "نام نباید بیشتر از ۸۰ کاراکتر باشد.",
        emailInvalid: "لطفاً یک نشانی ایمیل معتبر وارد کنید.",
        emailTooLong: "نشانی ایمیل بیش از حد طولانی است.",
        passwordRequired: "رمز عبور را وارد کنید.",
        passwordTooShort: "رمز عبور باید حداقل ۸ کاراکتر باشد.",
        passwordTooLong: "رمز عبور نباید بیشتر از ۱۲۸ کاراکتر باشد.",
        invalidCredentials: "ایمیل یا رمز عبور نادرست است.",
        emailExists: "حسابی با این ایمیل از قبل ثبت شده است.",
        validationFailed: "لطفاً خطاهای مشخص‌شده را اصلاح کنید.",
        networkError: "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
        genericError: "خطایی هنگام پردازش درخواست رخ داد.",
      },
    },
  },
  en: {
    appName: "NexusAI",
    statusSubtitle: "Bilingual AI inference platform with instant USDT and USDC settlement.",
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
      menuLabel: "Menu",
      features: "Features",
      pricing: "Pricing",
      blog: "Blog",
      dashboard: "Dashboard",
      admin: "Admin",
      login: "Login",
      getStarted: "Create Account",
      logout: "Log out",
      loggingOut: "Signing out...",
      logoutError: "Unable to sign out. Please try again.",
    },
    hero: {
      badge: "Bilingual AI API & Stablecoin Billing",
      headline: "Run AI pipelines with instant stablecoin billing",
      subtitle:
        "Run code checks and LLM pipelines in one RTL/LTR workspace, inspect live token usage, and settle invoices with USDT or USDC.",
      primaryCta: "Launch Workspace",
      secondaryCta: "View Pricing",
      trustLabel: "Supported settlement & developer tools",
      glass: {
        windowTitle: "Sample Runtime Preview",
        engineStatus: "Preview Ready",
        latencyLabel: "Sample",
        latencyMetric: "P95",
        latencyValue: "42ms",
        throughputLabel: "Sample Throughput",
        throughputValue: "1,420 tok/s",
        throughputPercent: 78,
        tabs: {
          audit: {
            label: "Code Audit",
            promptLabel: "Sample Request",
            promptParts: [
              { text: "Verify " },
              { text: "POST /api/webhooks/crypto", dir: "ltr", mono: true },
              { text: " signature with " },
              { text: "HMAC-SHA256", dir: "ltr", mono: true },
            ],
            status: "0 critical issues · signature verification passed",
            metaParts: [
              { text: "842 tokens", dir: "ltr", mono: true },
              { text: " · " },
              { text: "12.4ms verify", dir: "ltr", mono: true },
            ],
          },
          pipeline: {
            label: "API Pipeline",
            promptLabel: "Sample Flow",
            promptParts: [
              { text: "Route " },
              { text: "fa-IR", dir: "ltr", mono: true },
              { text: " stream across edge nodes to an instant " },
              { text: "USDT", dir: "ltr", mono: true },
              { text: " ledger" },
            ],
            status: "Simulated health · no queue backlog",
            metaParts: [
              { text: "1,420 tok/s", dir: "ltr", mono: true },
              { text: " · balanced nodes" },
            ],
          },
        },
      },
    },
    features: {
      eyebrow: "Core Architecture",
      title: "Low-latency request routing and direct crypto billing",
      subtitle:
        "Four core capabilities connecting bilingual routing, scoped team access, and instant stablecoin settlement.",
      workflow: {
        title: "End-to-End Request & Settlement Flow",
        description:
          "Each request routes to a regional node, verifies signatures, and records token usage immediately.",
        steps: ["Prompt", "Route", "Verify", "Settle"],
        activeStage: "Step 3 of 4 · Signature Verification",
        traceLine: "POST /v1/infer · region=eu-central · sig=ok",
        traceBadge: "38ms",
      },
      latency: {
        title: "Regional Edge Latency",
        description: "Automatic traffic distribution keeps response times steady during traffic spikes.",
        statValue: "4 Regions",
        statLabel: "Sample routing latency profile",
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
        title: "Bilingual RTL/LTR & Crypto Checkout",
        description:
          "Native RTL/LTR layout mirroring paired with direct USDT and USDC settlement.",
        diffTitle: "Bidirectional Layout Sync",
        rtlName: "Persian (RTL):",
        rtlCode: "dir=\"rtl\" · Vazirmatn",
        ltrName: "English (LTR):",
        ltrCode: "dir=\"ltr\" · Inter",
        invoiceTitle: "Sample Pro Invoice",
        invoiceId: "#NX-4092",
        amount: "49.00 USDT",
        network: "TRC-20 / ERC-20",
        confirmations: "Confirmations: 2/2",
        status: "Confirmed",
      },
    },
    pricing: {
      eyebrow: "Transparent Pricing",
      title: "Start free and scale with predictable usage billing",
      subtitle: "Pay by card or settle directly with stablecoins without hidden markups.",
      paymentBadge: "Card + USDT / USDC Supported",
      monthly: "Monthly",
      annual: "Annual",
      saveBadge: "Save 20%",
      perMonth: "/ mo",
      billedAnnually: "Billed annually",
      popularBadge: "Recommended",
      cta: "Choose Plan",
      tiers: [
        {
          id: "starter",
          name: "Starter",
          description: "For prototyping prompts and testing edge API routes.",
          monthlyPrice: "$0",
          annualPrice: "$0",
          isFree: true,
          features: [
            "100K tokens per month",
            "Bilingual FA/EN API access",
            "Up to 2 scoped API keys",
            "Technical docs & standard ticket support",
          ],
        },
        {
          id: "pro",
          name: "Pro",
          description: "For shipping production apps with predictable throughput.",
          monthlyPrice: "$49",
          annualPrice: "$39",
          highlighted: true,
          features: [
            "5M tokens per month",
            "Low-latency regional routing",
            "Instant USDT / USDC & Card billing",
            "Signed webhooks & priority queue",
          ],
        },
        {
          id: "enterprise",
          name: "Enterprise",
          description: "Dedicated capacity, custom governance, and tailored SLAs.",
          monthlyPrice: "$199",
          annualPrice: "$159",
          features: [
            "Unlimited team members & full RBAC",
            "Dedicated GPU inference pools",
            "Custom uptime SLA & dedicated onboarding",
            "Custom invoicing & multi-sig settlement",
          ],
        },
      ],
    },
    footer: {
      tagline: "Bilingual AI inference platform with direct crypto billing.",
      productTitle: "Product",
      resourcesTitle: "Resources",
      copyright: "© 2026 NexusAI. All rights reserved.",
      settlementNote: "Card, USDT & USDC supported",
    },
    auth: {
      brandTagline: "AI API & Crypto Billing",
      login: {
        pageTitle: "Sign in | NexusAI",
        heading: "Sign in to your account",
        subtitle: "Access your API keys, token usage, and billing ledger.",
        submit: "Sign in",
        submitting: "Signing in...",
        successToast: "Signed in successfully.",
        switchPrompt: "New to NexusAI?",
        switchCta: "Create an account",
      },
      register: {
        pageTitle: "Create account | NexusAI",
        heading: "Create your account",
        subtitle: "Set up your workspace to manage API routes and stablecoin billing.",
        submit: "Create account",
        submitting: "Creating account...",
        successToast: "Account created. Redirecting to your workspace.",
        switchPrompt: "Already have an account?",
        switchCta: "Sign in",
      },
      fields: {
        nameLabel: "Full name",
        namePlaceholder: "Your full name",
        emailLabel: "Email",
        emailPlaceholder: "you@company.com",
        passwordLabel: "Password",
        passwordLoginPlaceholder: "Enter your password",
        passwordRegisterPlaceholder: "At least 8 characters",
        passwordHint: "Use at least 8 characters.",
        showPassword: "Show password",
        hidePassword: "Hide password",
      },
      errors: {
        nameRequired: "Full name is required.",
        nameTooShort: "Name must be at least 2 characters.",
        nameTooLong: "Name must be at most 80 characters.",
        emailInvalid: "Enter a valid email address.",
        emailTooLong: "Email address is too long.",
        passwordRequired: "Password is required.",
        passwordTooShort: "Password must be at least 8 characters.",
        passwordTooLong: "Password must be at most 128 characters.",
        invalidCredentials: "Invalid email or password.",
        emailExists: "An account with this email already exists.",
        validationFailed: "Please review the highlighted fields.",
        networkError: "Unable to reach the server. Please try again.",
        genericError: "Something went wrong. Please try again.",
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

const LTR_TOKEN_PATTERN = /([A-Za-z0-9][A-Za-z0-9./_-]*)/g;
const LTR_TOKEN_EXACT = /^[A-Za-z0-9][A-Za-z0-9./_-]*$/;

/** Split text into neutral prose and embedded LTR technical/numeric tokens. */
export function splitBidiRuns(
  text: string
): readonly { value: string; isLtr: boolean }[] {
  return text
    .split(LTR_TOKEN_PATTERN)
    .filter(Boolean)
    .map((value) => ({
      value,
      isLtr: LTR_TOKEN_EXACT.test(value),
    }));
}
