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
    social: {
      googleLogin: string;
      googleRegister: string;
      githubLogin: string;
      githubRegister: string;
      divider: string;
      googlePreviewToast: string;
      githubPreviewToast: string;
    };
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
  admin: {
    pageTitle: string;
    title: string;
    subtitle: string;
    adminBadge: string;
    navAriaLabel: string;
    navOverview: string;
    navWorkspace: string;
    kpis: {
      mrrTitle: string;
      mrrSub: string;
      pendingCrypto: string;
      volumeTitle: string;
      requestsUnit: string;
      slaTitle: string;
      avgLatencyLabel: string;
      msUnit: string;
      workspacesTitle: string;
      activeKeysLabel: string;
    };
    charts: {
      uptimeTitle: string;
      uptimeSubtitle: string;
      throughputTitle: string;
      throughputSubtitle: string;
      metricTokens: string;
      metricRequests: string;
      tokensSeriesName: string;
      requestsSeriesName: string;
      latencyTitle: string;
      latencySubtitle: string;
      revenueCardTitle: string;
      revenueCardSubtitle: string;
      quixRevenueTitle: string;
      quixRevenueTotalLabel: string;
      confirmedLabel: string;
      pendingLabel: string;
      assetsCardTitle: string;
      assetsCardSubtitle: string;
      quixAssetTitle: string;
      quixAssetSubtitle: string;
      quixAssetTotalLabel: string;
      emptyAssets: string;
      revenueTableCaption: string;
      periodCol: string;
      assetsTableCaption: string;
      assetCol: string;
      amountCol: string;
      shareCol: string;
      reqUnit: string;
      errUnit: string;
      msUnit: string;
      statusLabels: {
        label: string;
        tableCaption: string;
        period: string;
        status: string;
        details: string;
        legend: string;
        inspect: string;
        empty: string;
        operational: string;
        degraded: string;
        outage: string;
        maintenance: string;
        unknown: string;
      };
      barLabels: {
        label: string;
        inspect: string;
        noData: string;
        missing: string;
        dataCaption: string;
        category: string;
        total: string;
        series: string;
        seriesValue: string;
        totalValue: string;
      };
      volumeLabels: {
        label: string;
        unit: string;
        empty: string;
        inspect: string;
        caption: string;
        priceRange: string;
        volume: string;
        share: string;
        level: string;
        range: string;
        amount: string;
        shareOfTotal: string;
        poc: string;
        pocBadge: string;
        inside: string;
        outside: string;
        totalVolume: string;
        valueArea: string;
        shareOfVolume: string;
      };
    };
    controls: {
      title: string;
      subtitle: string;
      empty: string;
      offLabel: string;
      onLabel: string;
      activeState: string;
      pausedState: string;
      updatedPrefix: string;
      flagUpdated: string;
      flagError: string;
      flagsMeta: {
        crypto_webhooks_enabled: {
          title: string;
          description: string;
        };
        edge_autoscaling: {
          title: string;
          description: string;
        };
      };
    };
    invoices: {
      title: string;
      subtitle: string;
      empty: string;
      confirmed: string;
      pending: string;
      expired: string;
    };
    usersTable: {
      title: string;
      subtitle: string;
      caption: string;
      scrollHint: string;
      empty: string;
      quotaBarLabel: string;
      colUser: string;
      colPlan: string;
      colRole: string;
      colQuota: string;
      colKeys: string;
      youBadge: string;
      selfRoleLocked: string;
      planLabelPrefix: string;
      roleLabelPrefix: string;
      updateSuccess: string;
      updateError: string;
      saving: string;
      plans: {
        STARTER: string;
        PRO: string;
        ENTERPRISE: string;
      };
      roles: {
        USER: string;
        ADMIN: string;
      };
    };
  };
  dashboard: {
    metaTitle: string;
    shell: {
      workspaceBadge: string;
      title: string;
      subtitle: string;
      navAriaLabel: string;
      tabOverview: string;
      tabBilling: string;
      tabAdmin: string;
      planPrefix: string;
      quotaSummaryPrefix: string;
      plans: {
        STARTER: string;
        PRO: string;
        ENTERPRISE: string;
      };
    };
    usage: {
      sectionAriaLabel: string;
      kpiTokensTitle: string;
      kpiTokensOf: string;
      kpiLatencyTitle: string;
      kpiLatencyUnit: string;
      kpiLatencyHint: string;
      kpiKeysTitle: string;
      kpiKeysActiveOf: string;
      kpiKeysHint: string;
      sparkTokensLabel: string;
      sparkLatencyLabel: string;
      sparkRequestsLabel: string;
      sparkLatestPrefix: string;
      sparkLatestEmpty: string;
      sparklineMessages: {
        inspect: string;
        sample: string;
        sampleValue: string;
        range: string;
        up: string;
        down: string;
      };
      chartTitle: string;
      chartSubtitle: string;
      chartEmptyHint: string;
      chartEmptyCta: string;
      metricTokens: string;
      metricRequests: string;
      tokensSeriesName: string;
      requestsSeriesName: string;
      tokUnit: string;
      reqUnit: string;
      lineLabels: {
        label: string;
        loading: string;
        loadingStatus: string;
        inspect: string;
        noData: string;
        missing: string;
        dataCaption: string;
        category: string;
        total: string;
        series: string;
        seriesValue: string;
        totalValue: string;
      };
      quotaTitle: string;
      quotaSubtitle: string;
      quotaUsedLabel: string;
      quotaRemainingLabel: string;
      quotaGaugeDetails: readonly string[];
      upgradeCta: string;
      endpointsTitle: string;
      endpointsSubtitle: string;
      endpointsTotalLabel: string;
      endpointsCenterShareSuffix: string;
      endpointsTableCaption: string;
      endpointsColEndpoint: string;
      endpointsColShare: string;
      endpointsColTokens: string;
      endpointsEmpty: string;
      endpointsCountSuffix: string;
    };
    keys: {
      title: string;
      subtitle: string;
      formTitle: string;
      nameLabel: string;
      namePlaceholder: string;
      nameRequired: string;
      nameLengthError: string;
      scopeLabel: string;
      submitButton: string;
      submittingButton: string;
      createSuccess: string;
      createError: string;
      revealTitle: string;
      revealWarning: string;
      copyButton: string;
      copiedButton: string;
      copiedAnnouncement: string;
      copyError: string;
      dismissReveal: string;
      listHeading: string;
      emptyState: string;
      activeBadge: string;
      inactiveBadge: string;
      prefixLabel: string;
      createdLabel: string;
      lastUsedLabel: string;
      neverUsed: string;
      toggleAriaPrefix: string;
      toggleSuccessActive: string;
      toggleSuccessInactive: string;
      toggleError: string;
      revokeButton: string;
      revokeConfirm: string;
      revokeCancel: string;
      revoking: string;
      revokeSuccess: string;
      revokeError: string;
      scopes: {
        INFERENCE: {
          label: string;
          hint: string;
        };
        AUDIT: {
          label: string;
          hint: string;
        };
        READ_ONLY: {
          label: string;
          hint: string;
        };
      };
    };
    billing: {
      metaTitle: string;
      summary: {
        currentPlanLabel: string;
        quotaLabel: string;
        usedLabel: string;
        tokensUnit: string;
      };
      checkout: {
        title: string;
        subtitle: string;
        planGroupLabel: string;
        activePlanBadge: string;
        perMonth: string;
        quotaSuffix: string;
        proDescription: string;
        enterpriseDescription: string;
        assetGroupLabel: string;
        usdtLabel: string;
        usdtNetwork: string;
        usdtNote: string;
        usdcLabel: string;
        usdcNetwork: string;
        usdcNote: string;
        submitButton: string;
        submittingButton: string;
        createSuccess: string;
        createError: string;
      };
      settlement: {
        title: string;
        emptyTitle: string;
        emptyDescription: string;
        invoiceCodeLabel: string;
        amountLabel: string;
        networkLabel: string;
        addressLabel: string;
        txHashLabel: string;
        txHashMissing: string;
        copyCodeAria: string;
        copyAddressAria: string;
        copyTxAria: string;
        copyButton: string;
        copiedButton: string;
        copiedAnnouncement: string;
        copyError: string;
        steps: readonly string[];
        simulatorTitle: string;
        simulatorDescription: string;
        simulateToggleAria: string;
        simulateSuccess: string;
        simulateError: string;
      };
      history: {
        title: string;
        subtitle: string;
        caption: string;
        scrollHint: string;
        empty: string;
        colCode: string;
        colPlan: string;
        colAmount: string;
        colAssetNetwork: string;
        colStatus: string;
        colDate: string;
        colAction: string;
        inspectButton: string;
        inspectingButton: string;
        statuses: {
          CONFIRMED: string;
          PENDING: string;
          EXPIRED: string;
        };
      };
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
      social: {
        googleLogin: "ورود با گوگل",
        googleRegister: "ثبت‌نام با گوگل",
        githubLogin: "ورود با گیت‌هاب",
        githubRegister: "ثبت‌نام با گیت‌هاب",
        divider: "یا ادامه با ایمیل",
        googlePreviewToast:
          "ورود با حساب گوگل در این نسخه آزمایشی فعال نیست؛ لطفاً با ایمیل و رمز عبور ادامه دهید.",
        githubPreviewToast:
          "ورود با حساب گیت‌هاب در این نسخه آزمایشی فعال نیست؛ لطفاً با ایمیل و رمز عبور ادامه دهید.",
      },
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
    admin: {
      pageTitle: "پنل مدیریت | نکسوس ای‌آی",
      title: "کنسول عملیات و مدیریت دسترسی",
      subtitle: "پایش مصرف توکن، پایداری سرویس، جریان تسویه رمزارز و مدیریت سطح دسترسی کاربران.",
      adminBadge: "مدیر کل",
      navAriaLabel: "ناوبری بخش‌های مدیریت",
      navOverview: "نمای کل سیستم",
      navWorkspace: "پنل کاربری من",
      kpis: {
        mrrTitle: "درآمد ماهانه اشتراک‌ها",
        mrrSub: "تسویه رمزارزی تاییدشده:",
        pendingCrypto: "در انتظار شبکه:",
        volumeTitle: "حجم پردازش ۱۴ روز اخیر",
        requestsUnit: "درخواست ثبت‌شده",
        slaTitle: "پایداری سرویس (۳۰ بازه)",
        avgLatencyLabel: "میانگین تأخیر:",
        msUnit: "میلی‌ثانیه",
        workspacesTitle: "فضاهای کاری ثبت‌شده",
        activeKeysLabel: "کلید API فعال:",
      },
      charts: {
        uptimeTitle: "وضعیت پایداری نودها و وب‌هوک‌ها در ۳۰ بازه اخیر",
        uptimeSubtitle: "بازبینی وضعیت پاسخ‌دهی مسیرهای اجرا و تاییدیه پرداخت در ۱۴ روز گذشته",
        throughputTitle: "روند مصرف روزانه در ۱۴ روز اخیر",
        throughputSubtitle: "نمایش نمودار را بین توکن مصرفی و تعداد درخواست تغییر دهید",
        metricTokens: "توکن مصرفی",
        metricRequests: "تعداد درخواست",
        tokensSeriesName: "توکن پردازش‌شده",
        requestsSeriesName: "درخواست API",
        latencyTitle: "توزیع تراکم تأخیر پاسخ‌دهی (۴۰ تا ۳۲۰ میلی‌ثانیه)",
        latencySubtitle: "نقطه تمرکز اصلی پاسخ‌ها (POC) و محدوده پرتراکم درخواست‌ها",
        revenueCardTitle: "جریان تسویه رمزارزی",
        revenueCardSubtitle: "مقایسه مبالغ تاییدشده با فاکتورهای در انتظار شبکه",
        quixRevenueTitle: "تسویه رمزارزی ۱۲ روزه",
        quixRevenueTotalLabel: "تسویه تاییدشده",
        confirmedLabel: "تاییدشده",
        pendingLabel: "در انتظار",
        assetsCardTitle: "سهم دارایی‌های پرداخت",
        assetsCardSubtitle: "تفکیک حجم دلاری فاکتورها بر اساس استیبل‌کوین",
        quixAssetTitle: "ترکیب استیبل‌کوین‌ها",
        quixAssetSubtitle: "حجم دلاری فاکتورها",
        quixAssetTotalLabel: "مجموع فاکتورها",
        emptyAssets: "هنوز فاکتور رمزارزی برای نمایش سهم استیبل‌کوین ثبت نشده است.",
        revenueTableCaption: "جدول جریان تسویه رمزارزی ۱۲ روزه",
        periodCol: "بازه",
        assetsTableCaption: "جدول سهم دارایی‌های پرداخت",
        assetCol: "دارایی",
        amountCol: "مبلغ دلاری",
        shareCol: "سهم",
        reqUnit: "درخواست",
        errUnit: "خطا",
        msUnit: "میلی‌ثانیه",
        statusLabels: {
          label: "تاریخچه پایداری سرویس",
          tableCaption: "داده‌های پایداری سرویس",
          period: "بازه زمانی",
          status: "وضعیت",
          details: "جزئیات",
          legend: "راهنمای وضعیت",
          inspect: "{label}: بررسی بازه",
          empty: "داده‌ای برای پایداری ثبت نشده است",
          operational: "پایدار",
          degraded: "کندی یا محدودیت نرخ",
          outage: "اختلال",
          maintenance: "نگهداری",
          unknown: "بدون داده",
        },
        barLabels: {
          label: "نمودار مصرف روزانه",
          inspect: "{label}: بررسی جزئیات روز",
          noData: "داده‌ای ثبت نشده است",
          missing: "بدون داده",
          dataCaption: "داده‌های {label}",
          category: "تاریخ",
          total: "مجموع",
          series: "سری",
          seriesValue: "{name}: {value}",
          totalValue: "مجموع {value}",
        },
        volumeLabels: {
          label: "پروفیل توزیع تأخیر",
          unit: "درخواست",
          empty: "داده‌ای از تأخیر ثبت نشده است",
          inspect: "{label}: بررسی بازه تأخیر",
          caption: "داده‌های {label}",
          priceRange: "بازه تأخیر",
          volume: "تعداد ({unit})",
          share: "سهم",
          level: "بازه",
          range: "{low} تا {high}",
          amount: "{volume} {unit}",
          shareOfTotal: "{share} از کل",
          poc: "اوج تراکم (POC)",
          pocBadge: "اوج",
          inside: "در محدوده اصلی",
          outside: "خارج از محدوده اصلی",
          totalVolume: "کل درخواست‌ها",
          valueArea: "محدوده تراکم · هدف {target}٪",
          shareOfVolume: "{share} از ترافیک",
        },
      },
      controls: {
        title: "تنظیمات عملیاتی سیستم",
        subtitle: "کنترل آنی قابلیت‌های زیرساخت در پایگاه‌داده",
        empty: "هیچ تنظیم سیستمی در پایگاه‌داده تعریف نشده است.",
        offLabel: "قطع",
        onLabel: "وصل",
        activeState: "فعال",
        pausedState: "متوقف",
        updatedPrefix: "آخرین تغییر:",
        flagUpdated: "تنظیم سیستم ذخیره شد.",
        flagError: "به‌روزرسانی تنظیم ناموفق بود و به حالت قبل بازگشت.",
        flagsMeta: {
          crypto_webhooks_enabled: {
            title: "تسویه خودکار وب‌هوک رمزارز",
            description: "پردازش و ارتقای آنی پلن پس از تایید امضای HMAC فاکتورهای USDT و USDC.",
          },
          edge_autoscaling: {
            title: "مقیاس‌پذیری خودکار نودهای مرزی",
            description: "توزیع پویا و جابه‌جایی ترافیک میان نواحی EU، US و ME در زمان اوج مصرف.",
          },
        },
      },
      invoices: {
        title: "آخرین فاکتورهای رمزارزی",
        subtitle: "دفتر کل تراکنش‌های TRC-20 و ERC-20",
        empty: "هنوز فاکتوری ثبت نشده است.",
        confirmed: "تاییدشده",
        pending: "در انتظار",
        expired: "منقضی",
      },
      usersTable: {
        title: "کاربران و سطح دسترسی (RBAC)",
        subtitle: "مدیریت پلن و نقش کاربران؛ تغییر نقش مدیر فعال برای جلوگیری از قفل شدن دسترسی غیرفعال است.",
        caption: "فهرست کاربران و سطوح دسترسی سیستم",
        scrollHint: "در صفحه‌های کوچک جدول به صورت افقی اسکرول می‌شود",
        empty: "هنوز هیچ حساب کاربری ثبت نشده است.",
        quotaBarLabel: "میزان مصرف سهمیه توکن",
        colUser: "کاربر",
        colPlan: "پلن اشتراک",
        colRole: "نقش",
        colQuota: "مصرف / سهمیه",
        colKeys: "کلیدها",
        youBadge: "شما",
        selfRoleLocked: "امکان تغییر نقش حساب مدیر فعال وجود ندارد",
        planLabelPrefix: "تغییر پلن برای",
        roleLabelPrefix: "تغییر نقش برای",
        updateSuccess: "تغییرات حساب کاربری ذخیره شد.",
        updateError: "به‌روزرسانی حساب کاربری انجام نشد.",
        saving: "در حال ذخیره...",
        plans: {
          STARTER: "پایه",
          PRO: "حرفه‌ای",
          ENTERPRISE: "سازمانی",
        },
        roles: {
          USER: "کاربر (USER)",
          ADMIN: "مدیر کل (ADMIN)",
        },
      },
    },
    dashboard: {
      metaTitle: "داشبورد کاربری و کلیدهای API | نکسوس ای‌آی",
      shell: {
        workspaceBadge: "فضای کاری API",
        title: "مصرف و کلیدهای دسترسی",
        subtitle: "پایش مصرف توکن، تاخیر درخواست‌ها و مدیریت کلیدهای محدودشده API.",
        navAriaLabel: "بخش‌های داشبورد",
        tabOverview: "نمای کلی",
        tabBilling: "صورتحساب رمزارزی",
        tabAdmin: "پنل مدیریت",
        planPrefix: "پلن",
        quotaSummaryPrefix: "سهمیه مصرف‌شده:",
        plans: {
          STARTER: "Starter",
          PRO: "Pro",
          ENTERPRISE: "Enterprise",
        },
      },
      usage: {
        sectionAriaLabel: "آمار مصرف و سهمیه حساب",
        kpiTokensTitle: "توکن مصرف‌شده",
        kpiTokensOf: "از سهمیه",
        kpiLatencyTitle: "میانگین تاخیر پاسخ",
        kpiLatencyUnit: "میلی‌ثانیه",
        kpiLatencyHint: "روند ۱۴ روز اخیر درخواست‌ها",
        kpiKeysTitle: "کلیدهای API فعال",
        kpiKeysActiveOf: "کلید از",
        kpiKeysHint: "روند درخواست‌های روزانه",
        sparkTokensLabel: "روند ۱۴ روزه توکن",
        sparkLatencyLabel: "روند ۱۴ روزه تاخیر",
        sparkRequestsLabel: "روند ۱۴ روزه درخواست‌ها",
        sparkLatestPrefix: "آخرین روز:",
        sparkLatestEmpty: "بدون داده",
        sparklineMessages: {
          inspect: "{label}: بررسی نمونه‌ها",
          sample: "نمونه {index}",
          sampleValue: "{name}: {value}",
          range: "از {first} تا {last}",
          up: "افزایش {percent}٪",
          down: "کاهش {percent}٪",
        },
        chartTitle: "مصرف ۱۴ روز اخیر",
        chartSubtitle: "نمای روزانه مصرف توکن و تعداد درخواست‌های ثبت‌شده روی API.",
        chartEmptyHint: "هنوز درخواستی ثبت نشده است؛ پس از اولین فراخوانی API نمودار پر می‌شود.",
        chartEmptyCta: "مدیریت و ساخت کلید API",
        metricTokens: "توکن‌ها",
        metricRequests: "درخواست‌ها",
        tokensSeriesName: "توکن مصرفی",
        requestsSeriesName: "تعداد درخواست",
        tokUnit: "توکن",
        reqUnit: "درخواست",
        lineLabels: {
          label: "نمودار خطی مصرف ۱۴ روز اخیر",
          loading: "در حال بارگذاری داده‌ها",
          loadingStatus: "در حال بارگذاری",
          inspect: "{label}: بررسی مقادیر",
          noData: "داده‌ای موجود نیست",
          missing: "بدون داده",
          dataCaption: "جدول داده‌های {label}",
          category: "تاریخ",
          total: "مجموع",
          series: "سری",
          seriesValue: "{name} {value}",
          totalValue: "مجموع {value}",
        },
        quotaTitle: "سهمیه ماهانه پلن",
        quotaSubtitle: "میزان توکن استفاده‌شده نسبت به سقف پلن فعلی.",
        quotaUsedLabel: "مصرف‌شده",
        quotaRemainingLabel: "باقی‌مانده",
        quotaGaugeDetails: ["مصرف سهمیه", "توکن باقی‌مانده"],
        upgradeCta: "مدیریت و ارتقا با رمزارز",
        endpointsTitle: "توزیع مصرف بر اساس مسیر API",
        endpointsSubtitle: "سهم هر مسیر از مجموع توکن‌های مصرف‌شده",
        endpointsTotalLabel: "مجموع مصرف",
        endpointsCenterShareSuffix: "از ترافیک",
        endpointsTableCaption: "تفکیک مصرف توکن بر اساس مسیر API",
        endpointsColEndpoint: "مسیر",
        endpointsColShare: "سهم",
        endpointsColTokens: "توکن",
        endpointsEmpty: "هنوز ترافیکی برای تفکیک مسیرهای API ثبت نشده است.",
        endpointsCountSuffix: "توکن",
      },
      keys: {
        title: "کلیدهای دسترسی API",
        subtitle: "کلیدها فقط با سطح دسترسی انتخاب‌شده صادر می‌شوند و مقدار کامل آن‌ها تنها یک بار هنگام ساخت نمایش داده می‌شود.",
        formTitle: "صدور کلید جدید",
        nameLabel: "نام کلید",
        namePlaceholder: "مثلاً سرور تولیدی، سرویس پایش",
        nameRequired: "نام کلید را وارد کنید.",
        nameLengthError: "نام کلید باید بین ۲ تا ۶۰ کاراکتر باشد.",
        scopeLabel: "سطح دسترسی (Scope)",
        submitButton: "ساخت کلید API",
        submittingButton: "در حال صدور...",
        createSuccess: "کلید API جدید ساخته شد.",
        createError: "خطا در ساخت کلید API. دوباره تلاش کنید.",
        revealTitle: "کلید جدید آماده است؛ همین حالا ذخیره کنید",
        revealWarning: "این مقدار کامل به دلایل امنیتی دیگر نمایش داده نخواهد شد.",
        copyButton: "کپی کلید",
        copiedButton: "کپی شد",
        copiedAnnouncement: "کلید API در کلیپ‌بورد کپی شد.",
        copyError: "دسترسی به کلیپ‌بورد ممکن نشد؛ کلید را به‌صورت دستی کپی کنید.",
        dismissReveal: "بستن پیام",
        listHeading: "کلیدهای ثبت‌شده",
        emptyState: "هنوز کلید API فعالی ندارید. از فرم بالا اولین کلید محدودشده خود را بسازید.",
        activeBadge: "فعال",
        inactiveBadge: "غیرفعال",
        prefixLabel: "پیشوند:",
        createdLabel: "ساخته‌شده:",
        lastUsedLabel: "آخرین استفاده:",
        neverUsed: "استفاده نشده",
        toggleAriaPrefix: "تغییر وضعیت فعال بودن کلید",
        toggleSuccessActive: "کلید API فعال شد.",
        toggleSuccessInactive: "کلید API غیرفعال شد.",
        toggleError: "تغییر وضعیت کلید ناموفق بود.",
        revokeButton: "لغو دائمی",
        revokeConfirm: "تایید حذف",
        revokeCancel: "انصراف",
        revoking: "در حال حذف...",
        revokeSuccess: "کلید API لغو و حذف شد.",
        revokeError: "حذف کلید API ناموفق بود.",
        scopes: {
          INFERENCE: {
            label: "اجرای کامل مدل (INFERENCE)",
            hint: "دسترسی به اجرای پایپ‌لاین‌ها، بررسی کد و تولید بردار معنایی.",
          },
          AUDIT: {
            label: "فقط بررسی و تحلیل (AUDIT)",
            hint: "محدود به مسیرهای ممیزی کد و گزارش آسیب‌پذیری بدون اجرای پایپ‌لاین عمومی.",
          },
          READ_ONLY: {
            label: "خواندن آمار و گزارش (READ_ONLY)",
            hint: "فقط امکان خواندن وضعیت مصرف و متادیتای کلید بدون اجرای مدل.",
          },
        },
      },
      billing: {
        metaTitle: "صورتحساب رمزارزی و ارتقای پلن | نکسوس ای‌آی",
        summary: {
          currentPlanLabel: "پلن فعلی",
          quotaLabel: "سهمیه ماهانه",
          usedLabel: "مصرف‌شده",
          tokensUnit: "توکن",
        },
        checkout: {
          title: "صدور فاکتور و ارتقای پلن",
          subtitle: "پلن و شبکه رمزارزی دلخواه را انتخاب کنید تا فاکتور اختصاصی تسویه صادر شود.",
          planGroupLabel: "انتخاب پلن",
          activePlanBadge: "پلن فعلی شما",
          perMonth: "ماهانه",
          quotaSuffix: "توکن سهمیه ماهانه",
          proDescription: "مناسب تیم‌های فنی با پایپ‌لاین‌های مداوم بررسی کد و استنتاج.",
          enterpriseDescription: "سهمیه بالا و آماده برای استقرارهای سازمانی و بارهای پرترافیک.",
          assetGroupLabel: "انتخاب رمزارز و شبکه",
          usdtLabel: "USDT",
          usdtNetwork: "TRC-20",
          usdtNote: "شبکه ترون با کارمزد پایین",
          usdcLabel: "USDC",
          usdcNetwork: "ERC-20",
          usdcNote: "شبکه استاندارد اتریوم",
          submitButton: "صدور فاکتور رمزارزی",
          submittingButton: "در حال صدور فاکتور...",
          createSuccess: "فاکتور رمزارزی جدید صادر شد.",
          createError: "صدور فاکتور انجام نشد. دوباره تلاش کنید.",
        },
        settlement: {
          title: "وضعیت تسویه فاکتور",
          emptyTitle: "فاکتوری برای نمایش انتخاب نشده است",
          emptyDescription: "برای صدور فاکتور با USDT یا USDC، پلن و شبکه را از بخش بالا انتخاب و ثبت کنید.",
          invoiceCodeLabel: "شناسه فاکتور",
          amountLabel: "مبلغ قابل پرداخت",
          networkLabel: "شبکه انتقال",
          addressLabel: "آدرس واریز اختصاصی",
          txHashLabel: "شناسه تراکنش (TxHash)",
          txHashMissing: "پس از تایید شبکه ثبت می‌شود",
          copyCodeAria: "کپی شناسه فاکتور",
          copyAddressAria: "کپی آدرس واریز",
          copyTxAria: "کپی شناسه تراکنش",
          copyButton: "کپی",
          copiedButton: "کپی شد",
          copiedAnnouncement: "مقدار در کلیپ‌بورد کپی شد.",
          copyError: "دسترسی به کلیپ‌بورد ممکن نشد؛ مقدار را به‌صورت دستی کپی کنید.",
          steps: [
            "صدور فاکتور",
            "در انتظار واریز",
            "تایید امضای وب‌هوک",
            "فعال‌سازی پلن",
          ],
          simulatorTitle: "آزمایش وب‌هوک امضاشده (محیط توسعه)",
          simulatorDescription: "فقط برای آزمایش محلی: یک پیام تایید تسویه با امضای HMAC-SHA256 روی این فاکتور ارسال می‌شود و تراکنش واقعی بلاک‌چین انجام نمی‌شود.",
          simulateToggleAria: "شبیه‌سازی تایید وب‌هوک رمزارزی",
          simulateSuccess: "وب‌هوک تسویه تایید شد و سهمیه پلن به‌روزرسانی شد.",
          simulateError: "شبیه‌سازی وب‌هوک ناموفق بود. دوباره تلاش کنید.",
        },
        history: {
          title: "تاریخچه فاکتورهای رمزارزی",
          subtitle: "فهرست فاکتورهای صادرشده و وضعیت تسویه آن‌ها.",
          caption: "تاریخچه فاکتورهای رمزارزی حساب کاربری",
          scrollHint: "برای مشاهده تمام ستون‌ها جدول را به صورت افقی اسکرول کنید",
          empty: "هنوز فاکتور رمزارزی برای این حساب ثبت نشده است.",
          colCode: "شناسه فاکتور",
          colPlan: "پلن",
          colAmount: "مبلغ",
          colAssetNetwork: "رمزارز / شبکه",
          colStatus: "وضعیت",
          colDate: "تاریخ",
          colAction: "اقدام",
          inspectButton: "نمایش جزئیات",
          inspectingButton: "در حال نمایش",
          statuses: {
            CONFIRMED: "تاییدشده",
            PENDING: "در انتظار واریز",
            EXPIRED: "منقضی‌شده",
          },
        },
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
      social: {
        googleLogin: "Continue with Google",
        googleRegister: "Continue with Google",
        githubLogin: "Continue with GitHub",
        githubRegister: "Continue with GitHub",
        divider: "Or continue with email",
        googlePreviewToast:
          "Google sign-in is disabled in this preview; please continue with email and password.",
        githubPreviewToast:
          "GitHub sign-in is disabled in this preview; please continue with email and password.",
      },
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
    admin: {
      pageTitle: "Admin Console | NexusAI",
      title: "Operations & RBAC Console",
      subtitle: "Monitor token throughput, service SLA, crypto settlement flow, and workspace permissions.",
      adminBadge: "Admin",
      navAriaLabel: "Admin console navigation",
      navOverview: "Overview",
      navWorkspace: "User Workspace",
      kpis: {
        mrrTitle: "Active Plan MRR",
        mrrSub: "Confirmed crypto:",
        pendingCrypto: "Pending settlement:",
        volumeTitle: "14-Day Throughput",
        requestsUnit: "logged requests",
        slaTitle: "Service SLA (30 periods)",
        avgLatencyLabel: "Avg latency:",
        msUnit: "ms",
        workspacesTitle: "Workspaces",
        activeKeysLabel: "Active API keys:",
      },
      charts: {
        uptimeTitle: "Node & crypto webhook health across 30 periods",
        uptimeSubtitle: "Availability across inference endpoints and payment webhooks over the last 14 days",
        throughputTitle: "Daily volume over the last 14 days",
        throughputSubtitle: "Switch between processed tokens and API requests per day",
        metricTokens: "Tokens",
        metricRequests: "Requests",
        tokensSeriesName: "Tokens processed",
        requestsSeriesName: "API requests",
        latencyTitle: "Request latency density (40–320 ms)",
        latencySubtitle: "Point of control and core latency distribution across logged traffic",
        revenueCardTitle: "Crypto settlement flow",
        revenueCardSubtitle: "Confirmed settlements vs pending network invoices",
        quixRevenueTitle: "Crypto Settlement (12d)",
        quixRevenueTotalLabel: "Confirmed USD",
        confirmedLabel: "Confirmed",
        pendingLabel: "Pending",
        assetsCardTitle: "Settlement asset share",
        assetsCardSubtitle: "USD invoice volume by stablecoin",
        quixAssetTitle: "Stablecoin Mix",
        quixAssetSubtitle: "USD volume by asset",
        quixAssetTotalLabel: "Total billed",
        emptyAssets: "No crypto invoices recorded yet to display stablecoin share.",
        revenueTableCaption: "12-day crypto settlement breakdown",
        periodCol: "Period",
        assetsTableCaption: "Settlement asset share breakdown",
        assetCol: "Asset",
        amountCol: "Amount (USD)",
        shareCol: "Share",
        reqUnit: "req",
        errUnit: "err",
        msUnit: "ms",
        statusLabels: {
          label: "Service uptime history",
          tableCaption: "{label} data",
          period: "Period",
          status: "Status",
          details: "Details",
          legend: "Status legend",
          inspect: "{label}: inspect period",
          empty: "No status data recorded",
          operational: "Operational",
          degraded: "Degraded",
          outage: "Outage",
          maintenance: "Maintenance",
          unknown: "No data",
        },
        barLabels: {
          label: "Daily volume bar chart",
          inspect: "{label}: inspect categories",
          noData: "No data",
          missing: "no data",
          dataCaption: "{label} data",
          category: "Date",
          total: "Total",
          series: "Series",
          seriesValue: "{name} {value}",
          totalValue: "Total {value}",
        },
        volumeLabels: {
          label: "Request latency profile",
          unit: "req",
          empty: "No latency data recorded",
          inspect: "{label}: inspect latency bucket",
          caption: "{label} data",
          priceRange: "Latency range",
          volume: "Volume ({unit})",
          share: "Share",
          level: "Bucket",
          range: "{low} to {high}",
          amount: "{volume} {unit}",
          shareOfTotal: "{share} of total",
          poc: "Point of control",
          pocBadge: "POC",
          inside: "Inside value area",
          outside: "Outside value area",
          totalVolume: "Total requests",
          valueArea: "Value area · {target}% target",
          shareOfVolume: "{share} of traffic",
        },
      },
      controls: {
        title: "Runtime System Flags",
        subtitle: "Persisted feature controls updated immediately across the platform",
        empty: "No runtime system flags configured.",
        offLabel: "OFF",
        onLabel: "ON",
        activeState: "Active",
        pausedState: "Paused",
        updatedPrefix: "Updated:",
        flagUpdated: "System flag updated.",
        flagError: "Failed to update flag. Restored previous value.",
        flagsMeta: {
          crypto_webhooks_enabled: {
            title: "Crypto Webhook Settlement",
            description: "Automatically settle USDT and USDC invoices after HMAC signature verification.",
          },
          edge_autoscaling: {
            title: "Edge Node Autoscaling",
            description: "Rebalance inference traffic across EU, US, and ME regional POPs during load spikes.",
          },
        },
      },
      invoices: {
        title: "Recent Crypto Invoices",
        subtitle: "Latest TRC-20 and ERC-20 billing ledger",
        empty: "No invoices recorded yet.",
        confirmed: "Confirmed",
        pending: "Pending",
        expired: "Expired",
      },
      usersTable: {
        title: "Accounts & RBAC",
        subtitle: "Update user plans or roles. Self-demotion is blocked to prevent admin lockout.",
        caption: "Workspace accounts, plans, roles, and quota consumption",
        scrollHint: "Swipe horizontally on narrow screens to view all columns",
        empty: "No user accounts found.",
        quotaBarLabel: "Token quota usage",
        colUser: "User",
        colPlan: "Plan",
        colRole: "Role",
        colQuota: "Used / Quota",
        colKeys: "Keys",
        youBadge: "You",
        selfRoleLocked: "Cannot demote the active admin account",
        planLabelPrefix: "Plan for",
        roleLabelPrefix: "Role for",
        updateSuccess: "User account updated.",
        updateError: "Failed to update user account.",
        saving: "Saving...",
        plans: {
          STARTER: "Starter",
          PRO: "Pro",
          ENTERPRISE: "Enterprise",
        },
        roles: {
          USER: "User",
          ADMIN: "Admin",
        },
      },
    },
    dashboard: {
      metaTitle: "Dashboard & Scoped API Keys | NexusAI",
      shell: {
        workspaceBadge: "API Workspace",
        title: "Usage & Scoped Keys",
        subtitle: "Monitor token consumption, request latency, and scoped API credentials.",
        navAriaLabel: "Dashboard sections",
        tabOverview: "Overview",
        tabBilling: "Crypto Billing",
        tabAdmin: "Admin",
        planPrefix: "Plan",
        quotaSummaryPrefix: "Quota used:",
        plans: {
          STARTER: "Starter",
          PRO: "Pro",
          ENTERPRISE: "Enterprise",
        },
      },
      usage: {
        sectionAriaLabel: "Account usage and quota overview",
        kpiTokensTitle: "Tokens Used",
        kpiTokensOf: "of quota",
        kpiLatencyTitle: "Avg Latency",
        kpiLatencyUnit: "ms",
        kpiLatencyHint: "14-day latency trend",
        kpiKeysTitle: "Active API Keys",
        kpiKeysActiveOf: "of",
        kpiKeysHint: "14-day request trend",
        sparkTokensLabel: "14-day token trend",
        sparkLatencyLabel: "14-day latency trend",
        sparkRequestsLabel: "14-day request trend",
        sparkLatestPrefix: "Latest day:",
        sparkLatestEmpty: "No sample",
        sparklineMessages: {
          inspect: "{label}: inspect samples",
          sample: "Sample {index}",
          sampleValue: "{name}: {value}",
          range: "from {first} to {last}",
          up: "up {percent}%",
          down: "down {percent}%",
        },
        chartTitle: "14-Day Consumption",
        chartSubtitle: "Daily token throughput and logged request volume across your API keys.",
        chartEmptyHint: "No API traffic recorded yet. Requests appear here after your first call.",
        chartEmptyCta: "Create an API Key",
        metricTokens: "Tokens",
        metricRequests: "Requests",
        tokensSeriesName: "Tokens used",
        requestsSeriesName: "Requests",
        tokUnit: "tokens",
        reqUnit: "requests",
        lineLabels: {
          label: "14-day usage line chart",
          loading: "Loading data",
          loadingStatus: "Loading",
          inspect: "{label}: inspect values",
          noData: "No data",
          missing: "no data",
          dataCaption: "{label} data",
          category: "Date",
          total: "Total",
          series: "Series",
          seriesValue: "{name} {value}",
          totalValue: "Total {value}",
        },
        quotaTitle: "Monthly Plan Quota",
        quotaSubtitle: "Current token consumption against your plan ceiling.",
        quotaUsedLabel: "Used",
        quotaRemainingLabel: "Remaining",
        quotaGaugeDetails: ["Quota used", "Tokens left"],
        upgradeCta: "Upgrade with Crypto",
        endpointsTitle: "Usage by Endpoint",
        endpointsSubtitle: "Token distribution across invoked routes",
        endpointsTotalLabel: "Total logged",
        endpointsCenterShareSuffix: "of traffic",
        endpointsTableCaption: "Token usage breakdown by API endpoint",
        endpointsColEndpoint: "Endpoint",
        endpointsColShare: "Share",
        endpointsColTokens: "Tokens",
        endpointsEmpty: "No endpoint requests logged yet to compute route breakdown.",
        endpointsCountSuffix: "tokens",
      },
      keys: {
        title: "Scoped API Keys",
        subtitle: "Keys are hashed before storage. The full secret token is shown once at creation.",
        formTitle: "Create Scoped Key",
        nameLabel: "Key name",
        namePlaceholder: "e.g. production-gateway, ci-auditor",
        nameRequired: "Enter a key name.",
        nameLengthError: "Key name must be between 2 and 60 characters.",
        scopeLabel: "Access scope",
        submitButton: "Generate API Key",
        submittingButton: "Generating...",
        createSuccess: "Scoped API key generated.",
        createError: "Unable to create API key. Please try again.",
        revealTitle: "Key Created: Copy Now",
        revealWarning: "For security, this secret value will not be shown again after you leave or dismiss.",
        copyButton: "Copy key",
        copiedButton: "Copied",
        copiedAnnouncement: "API key copied to clipboard.",
        copyError: "Clipboard access blocked. Select and copy the key manually.",
        dismissReveal: "Dismiss",
        listHeading: "Issued Keys",
        emptyState: "No API keys issued yet. Create your first scoped key above.",
        activeBadge: "Active",
        inactiveBadge: "Paused",
        prefixLabel: "Prefix:",
        createdLabel: "Created:",
        lastUsedLabel: "Last used:",
        neverUsed: "Never used",
        toggleAriaPrefix: "Toggle active status for key",
        toggleSuccessActive: "API key enabled.",
        toggleSuccessInactive: "API key paused.",
        toggleError: "Failed to update key state.",
        revokeButton: "Revoke",
        revokeConfirm: "Confirm revoke",
        revokeCancel: "Cancel",
        revoking: "Revoking...",
        revokeSuccess: "API key revoked.",
        revokeError: "Failed to revoke API key.",
        scopes: {
          INFERENCE: {
            label: "Full Inference (INFERENCE)",
            hint: "Access code audits, AI pipelines, and embedding endpoints.",
          },
          AUDIT: {
            label: "Audit Only (AUDIT)",
            hint: "Restricted to security review and static analysis endpoints.",
          },
          READ_ONLY: {
            label: "Read-Only Telemetry (READ_ONLY)",
            hint: "Inspect usage stats and key metadata without invoking models.",
          },
        },
      },
      billing: {
        metaTitle: "Crypto Billing & Plan Upgrades | NexusAI",
        summary: {
          currentPlanLabel: "Current plan",
          quotaLabel: "Monthly quota",
          usedLabel: "Tokens used",
          tokensUnit: "tokens",
        },
        checkout: {
          title: "Plan Upgrade & Stablecoin Checkout",
          subtitle: "Select a billing tier and stablecoin network to issue a settlement invoice.",
          planGroupLabel: "Select billing plan",
          activePlanBadge: "Current plan",
          perMonth: "/ month",
          quotaSuffix: "monthly tokens",
          proDescription: "Built for teams running regular code audits and inference pipelines.",
          enterpriseDescription: "High-volume monthly capacity for organization-wide API traffic.",
          assetGroupLabel: "Settlement asset and network",
          usdtLabel: "USDT",
          usdtNetwork: "TRC-20",
          usdtNote: "Low-fee TRON rail",
          usdcLabel: "USDC",
          usdcNetwork: "ERC-20",
          usdcNote: "Ethereum mainnet rail",
          submitButton: "Generate Crypto Invoice",
          submittingButton: "Generating invoice...",
          createSuccess: "Crypto invoice generated.",
          createError: "Unable to create invoice. Please try again.",
        },
        settlement: {
          title: "Live Settlement Status",
          emptyTitle: "No active invoice selected",
          emptyDescription: "Choose a plan tier and settlement rail above to generate your first crypto invoice.",
          invoiceCodeLabel: "Invoice code",
          amountLabel: "Amount due",
          networkLabel: "Settlement network",
          addressLabel: "Dedicated deposit address",
          txHashLabel: "Transaction hash",
          txHashMissing: "Recorded upon confirmation",
          copyCodeAria: "Copy invoice code",
          copyAddressAria: "Copy deposit address",
          copyTxAria: "Copy transaction hash",
          copyButton: "Copy",
          copiedButton: "Copied",
          copiedAnnouncement: "Copied to clipboard.",
          copyError: "Clipboard access blocked. Copy the value manually.",
          steps: [
            "Invoice Created",
            "Awaiting Transfer",
            "Signature Verified",
            "Plan Active",
          ],
          simulatorTitle: "Signed Webhook Test Control (Dev Only)",
          simulatorDescription: "Local development control: dispatches a signed HMAC-SHA256 settlement event for this pending invoice without an on-chain transaction.",
          simulateToggleAria: "Simulate signed crypto webhook settlement",
          simulateSuccess: "Settlement webhook verified and account quota updated.",
          simulateError: "Webhook simulation failed. Please try again.",
        },
        history: {
          title: "Crypto Invoice History",
          subtitle: "Issued stablecoin invoices and verification status.",
          caption: "Crypto invoices and settlement ledger",
          scrollHint: "Scroll horizontally to view all invoice columns",
          empty: "No crypto invoices recorded yet.",
          colCode: "Invoice",
          colPlan: "Plan",
          colAmount: "Amount",
          colAssetNetwork: "Asset / Network",
          colStatus: "Status",
          colDate: "Date",
          colAction: "Details",
          inspectButton: "Inspect",
          inspectingButton: "Active",
          statuses: {
            CONFIRMED: "Confirmed",
            PENDING: "Pending",
            EXPIRED: "Expired",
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
