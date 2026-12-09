This file is a merged representation of a subset of the codebase, containing files not matching ignore patterns, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of a subset of the repository's contents that is considered the most important context.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching these patterns are excluded: .agents/**, .hermes/**, .qoder/**, .qwen/**, src/components/vendor/**, src/components/charts/**, src/components/motion/**, public/**, package-lock.json, tsconfig.tsbuildinfo, src.zip, .env*
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
```
prisma/
  schema.prisma
  seed.mjs
scripts/
  next-build.mjs
src/
  app/
    [locale]/
      admin/
        page.tsx
      dashboard/
        page.tsx
      login/
        page.tsx
      register/
        page.tsx
      layout.tsx
      page.tsx
    api/
      admin/
        flags/
          route.ts
        overview/
          route.ts
        users/
          [id]/
            route.ts
      auth/
        login/
          route.ts
        logout/
          route.ts
        me/
          route.ts
        register/
          route.ts
      billing/
        crypto/
          checkout/
            route.ts
          simulate/
            route.ts
      dashboard/
        keys/
          [id]/
            route.ts
          route.ts
        overview/
          route.ts
      webhooks/
        crypto/
          route.ts
    globals.css
  components/
    admin/
      admin-charts.tsx
      admin-shell.tsx
      system-controls.tsx
      users-table.tsx
    auth/
      auth-shell.tsx
      login-form.tsx
      register-form.tsx
    dashboard/
      api-keys-panel.tsx
      dashboard-shell.tsx
      usage-overview.tsx
    home/
      features-bento.tsx
      hero-glass-card.tsx
      hero-section.tsx
      pricing-section.tsx
    layout/
      footer.tsx
      navbar.tsx
    locale-switcher.tsx
  lib/
    hooks/
      use-controllable.ts
      use-dismiss.ts
      use-hover-capable.ts
      use-hover-gesture.ts
      use-tap-gesture.ts
    validators/
      admin.ts
      auth.ts
      dashboard.ts
    admin-metrics.ts
    auth.ts
    beui-i18n.tsx
    crypto-billing.ts
    db.ts
    ease.ts
    i18n.ts
    layers.ts
    merge-refs.ts
    session.ts
    text-shimmer.ts
    touch.ts
    utils.ts
  proxy.ts
.gitignore
AGENTS.md
CLAUDE.md
components.json
next-env.d.ts
next.config.ts
package.json
PLAN.md
postcss.config.mjs
QWEN.md
skills-lock.json
tsconfig.json
v.bat
VENDOR_INDEX.md
```

# Files

## File: scripts/next-build.mjs
```javascript
import { spawnSync } from "node:child_process";
import path from "node:path";

const nextBin = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");
const isVercel = process.env.VERCEL === "1";
const args = isVercel ? ["build"] : ["build", "--webpack"];

const result = spawnSync(process.execPath, [nextBin, ...args], {
  stdio: "inherit",
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
```

## File: src/app/[locale]/admin/page.tsx
```typescript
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
```

## File: src/app/[locale]/dashboard/page.tsx
```typescript
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ApiKeysPanel } from "@/components/dashboard/api-keys-panel";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { UsageOverview } from "@/components/dashboard/usage-overview";
import { getCurrentUser } from "@/lib/auth";
import {
  getUserDashboardOverview,
  SAFE_API_KEY_SELECT,
  serializeApiKey,
} from "@/lib/crypto-billing";
import { getDictionary, getDirection, isValidLocale } from "@/lib/i18n";
import { prisma } from "@/lib/db";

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
    title: dict.dashboard.metaTitle,
  };
}

export default async function DashboardPage({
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

  const [overview, rawKeys] = await Promise.all([
    getUserDashboardOverview(currentUser.id),
    prisma.apiKey.findMany({
      where: { userId: currentUser.id },
      select: SAFE_API_KEY_SELECT,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!overview) {
    redirect(`/${locale}/login`);
  }

  const dict = getDictionary(locale);
  const dir = getDirection(locale);
  const serializedKeys = rawKeys.map(serializeApiKey);

  return (
    <DashboardShell
      locale={locale}
      dir={dir}
      dict={dict}
      user={{
        name: overview.user.name,
        email: overview.user.email,
        role: overview.user.role,
        plan: overview.user.plan,
        usagePct: overview.user.usagePct,
      }}
      activeTab="overview"
    >
      <UsageOverview
        locale={locale}
        dir={dir}
        copy={dict.dashboard.usage}
        overview={overview}
      />

      <ApiKeysPanel
        locale={locale}
        dir={dir}
        copy={dict.dashboard.keys}
        initialKeys={serializedKeys}
      />
    </DashboardShell>
  );
}
```

## File: src/app/[locale]/login/page.tsx
```typescript
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getDictionary, isValidLocale } from "@/lib/i18n";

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
    title: dict.auth.login.pageTitle,
  };
}

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);

  return (
    <AuthShell
      locale={locale}
      headingId="login-heading"
      brandLabel={`${dict.appName} · ${dict.auth.brandTagline}`}
      heading={dict.auth.login.heading}
      subtitle={dict.auth.login.subtitle}
      switchPrompt={dict.auth.login.switchPrompt}
      switchCta={dict.auth.login.switchCta}
      switchHref={`/${locale}/register`}
    >
      <LoginForm locale={locale} dict={dict} />
    </AuthShell>
  );
}
```

## File: src/app/[locale]/register/page.tsx
```typescript
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getDictionary, isValidLocale } from "@/lib/i18n";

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
    title: dict.auth.register.pageTitle,
  };
}

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);

  return (
    <AuthShell
      locale={locale}
      headingId="register-heading"
      brandLabel={`${dict.appName} · ${dict.auth.brandTagline}`}
      heading={dict.auth.register.heading}
      subtitle={dict.auth.register.subtitle}
      switchPrompt={dict.auth.register.switchPrompt}
      switchCta={dict.auth.register.switchCta}
      switchHref={`/${locale}/login`}
    >
      <RegisterForm locale={locale} dict={dict} />
    </AuthShell>
  );
}
```

## File: src/app/api/admin/flags/route.ts
```typescript
import { NextResponse, type NextRequest } from "next/server";
import { getSystemFlags } from "@/lib/admin-metrics";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseAdminBody, toggleFlagSchema } from "@/lib/validators/admin";

export async function PATCH(request: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (currentUser.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = await parseAdminBody(request, toggleFlagSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const updatedFlag = await prisma.systemFlag.upsert({
    where: { key: parsed.data.key },
    update: { enabled: parsed.data.enabled },
    create: { key: parsed.data.key, enabled: parsed.data.enabled },
  });

  const flags = await getSystemFlags();

  return NextResponse.json(
    {
      flag: {
        key: updatedFlag.key,
        enabled: updatedFlag.enabled,
        updatedAt: updatedFlag.updatedAt.toISOString(),
      },
      flags,
    },
    { status: 200 }
  );
}
```

## File: src/app/api/admin/overview/route.ts
```typescript
import { NextResponse } from "next/server";
import { getAdminOverview } from "@/lib/admin-metrics";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (currentUser.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const overview = await getAdminOverview();
  return NextResponse.json(overview, { status: 200 });
}
```

## File: src/app/api/admin/users/[id]/route.ts
```typescript
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser, SAFE_USER_SELECT } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseAdminBody, updateUserSchema } from "@/lib/validators/admin";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (currentUser.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: rawId } = await context.params;
  const targetUserId = rawId?.trim();
  if (!targetUserId || targetUserId.length > 64) {
    return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  }

  const parsed = await parseAdminBody(request, updateUserSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  // Prevent an active administrator from removing their own ADMIN privileges.
  if (
    targetUserId === currentUser.id &&
    parsed.data.role !== undefined &&
    parsed.data.role !== "ADMIN"
  ) {
    return NextResponse.json(
      { error: "Administrators cannot demote their own role" },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const updateData: {
    role?: "USER" | "ADMIN";
    plan?: "STARTER" | "PRO" | "ENTERPRISE";
    tokenQuota?: number;
  } = {};

  if (parsed.data.role !== undefined) {
    updateData.role = parsed.data.role;
  }
  if (parsed.data.plan !== undefined) {
    updateData.plan = parsed.data.plan;
  }
  if (parsed.data.tokenQuota !== undefined) {
    updateData.tokenQuota = parsed.data.tokenQuota;
  }

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: updateData,
    select: {
      ...SAFE_USER_SELECT,
      _count: {
        select: {
          apiKeys: true,
          cryptoInvoices: true,
        },
      },
    },
  });

  return NextResponse.json(
    {
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        role: updated.role,
        plan: updated.plan,
        tokenQuota: updated.tokenQuota,
        tokensUsed: updated.tokensUsed,
        apiKeysCount: updated._count.apiKeys,
        invoicesCount: updated._count.cryptoInvoices,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    },
    { status: 200 }
  );
}
```

## File: src/app/api/auth/login/route.ts
```typescript
import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionResponse,
  SAFE_USER_SELECT,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { loginSchema, parseAuthBody } from "@/lib/validators/auth";

// Precomputed cost-12 bcrypt hash to equalize timing when the account does not exist.
const DUMMY_BCRYPT_HASH =
  "$2b$12$vMi0b47AwEyfacHOwcvAHuRqEWLca.myfovWg77rdFGzLg/aWhoY2";

export async function POST(request: NextRequest) {
  const parsed = await parseAuthBody(request, loginSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  const account = await prisma.user.findUnique({
    where: { email },
    select: {
      ...SAFE_USER_SELECT,
      passwordHash: true,
    },
  });

  const passwordMatches = await verifyPassword(
    password,
    account?.passwordHash ?? DUMMY_BCRYPT_HASH
  );

  if (!account || !passwordMatches) {
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  }

  const { passwordHash: _omitted, ...safeUser } = account;
  void _omitted;

  return createSessionResponse(safeUser, 200);
}
```

## File: src/app/api/auth/logout/route.ts
```typescript
import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/session";

export async function POST() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  clearSessionCookie(response);
  return response;
}
```

## File: src/app/api/auth/me/route.ts
```typescript
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ user }, { status: 200 });
}
```

## File: src/app/api/auth/register/route.ts
```typescript
import { Prisma } from "@prisma/client";
import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionResponse,
  hashPassword,
  SAFE_USER_SELECT,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseAuthBody, registerSchema } from "@/lib/validators/auth";

export async function POST(request: NextRequest) {
  const parsed = await parseAuthBody(request, registerSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        // Always enforce lowest privilege on public registration regardless of client input.
        role: "USER",
      },
      select: SAFE_USER_SELECT,
    });

    return await createSessionResponse(user, 201);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    throw error;
  }
}
```

## File: src/app/api/billing/crypto/checkout/route.ts
```typescript
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  CRYPTO_PLAN_CONFIG,
  generateInvoiceCode,
  getAssetDepositDetails,
  serializeCryptoInvoice,
} from "@/lib/crypto-billing";
import { prisma } from "@/lib/db";
import {
  cryptoCheckoutSchema,
  parseDashboardBody,
} from "@/lib/validators/dashboard";

export async function POST(request: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await parseDashboardBody(request, cryptoCheckoutSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const { plan, asset } = parsed.data;
  const { amountUsd } = CRYPTO_PLAN_CONFIG[plan];
  const { network, depositAddress } = getAssetDepositDetails(asset);

  const invoice = await prisma.cryptoInvoice.create({
    data: {
      invoiceCode: generateInvoiceCode(),
      userId: currentUser.id,
      plan,
      amountUsd,
      asset,
      network,
      depositAddress,
      status: "PENDING",
    },
  });

  return NextResponse.json(
    { invoice: serializeCryptoInvoice(invoice) },
    { status: 201 }
  );
}
```

## File: src/app/api/billing/crypto/simulate/route.ts
```typescript
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  generateSimulatedTxHash,
  settleCryptoInvoice,
  signCryptoWebhookPayload,
  verifyCryptoWebhookSignature,
} from "@/lib/crypto-billing";
import { prisma } from "@/lib/db";
import {
  cryptoWebhookPayloadSchema,
  parseDashboardBody,
  simulateCryptoWebhookSchema,
} from "@/lib/validators/dashboard";

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await parseDashboardBody(request, simulateCryptoWebhookSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const invoice = await prisma.cryptoInvoice.findFirst({
    where: {
      userId: currentUser.id,
      ...(parsed.data.invoiceId
        ? { id: parsed.data.invoiceId }
        : { invoiceCode: parsed.data.invoiceCode }),
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const webhookPayload = cryptoWebhookPayloadSchema.parse({
    event: "invoice.confirmed",
    invoiceCode: invoice.invoiceCode,
    txHash: invoice.txHash ?? generateSimulatedTxHash(),
    amountUsd: invoice.amountUsd,
    asset: invoice.asset === "USDC" ? "USDC" : "USDT",
  });

  const rawBody = JSON.stringify(webhookPayload);
  const signature = signCryptoWebhookPayload(rawBody);
  const signatureVerified = verifyCryptoWebhookSignature(rawBody, signature);

  if (!signatureVerified) {
    return NextResponse.json(
      { error: "Failed to verify simulated webhook signature" },
      { status: 500 }
    );
  }

  const result = await settleCryptoInvoice({
    invoiceCode: webhookPayload.invoiceCode,
    txHash: webhookPayload.txHash,
    amountUsd: webhookPayload.amountUsd,
    asset: webhookPayload.asset,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      simulated: true,
      signatureVerified: true,
      idempotent: result.idempotent,
      txHash: webhookPayload.txHash,
      invoice: result.invoice,
      ...(result.idempotent ? {} : { user: result.user }),
    },
    { status: 200 }
  );
}
```

## File: src/app/api/dashboard/keys/[id]/route.ts
```typescript
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { SAFE_API_KEY_SELECT, serializeApiKey } from "@/lib/crypto-billing";
import { prisma } from "@/lib/db";
import {
  parseDashboardBody,
  updateApiKeySchema,
} from "@/lib/validators/dashboard";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const keyId = rawId?.trim();
  if (!keyId || keyId.length > 64) {
    return NextResponse.json({ error: "Invalid key id" }, { status: 400 });
  }

  const parsed = await parseDashboardBody(request, updateApiKeySchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const updated = await prisma.apiKey.updateMany({
    where: {
      id: keyId,
      userId: currentUser.id,
    },
    data: {
      isActive: parsed.data.isActive,
    },
  });

  if (updated.count === 0) {
    return NextResponse.json({ error: "API key not found" }, { status: 404 });
  }

  const apiKey = await prisma.apiKey.findFirst({
    where: {
      id: keyId,
      userId: currentUser.id,
    },
    select: SAFE_API_KEY_SELECT,
  });

  if (!apiKey) {
    return NextResponse.json({ error: "API key not found" }, { status: 404 });
  }

  return NextResponse.json(
    { apiKey: serializeApiKey(apiKey) },
    { status: 200 }
  );
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const keyId = rawId?.trim();
  if (!keyId || keyId.length > 64) {
    return NextResponse.json({ error: "Invalid key id" }, { status: 400 });
  }

  const deleted = await prisma.apiKey.deleteMany({
    where: {
      id: keyId,
      userId: currentUser.id,
    },
  });

  if (deleted.count === 0) {
    return NextResponse.json({ error: "API key not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id: keyId }, { status: 200 });
}
```

## File: src/app/api/dashboard/keys/route.ts
```typescript
import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { SAFE_API_KEY_SELECT, serializeApiKey } from "@/lib/crypto-billing";
import { prisma } from "@/lib/db";
import {
  createApiKeySchema,
  parseDashboardBody,
} from "@/lib/validators/dashboard";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await prisma.apiKey.findMany({
    where: { userId: currentUser.id },
    select: SAFE_API_KEY_SELECT,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    { keys: rows.map(serializeApiKey) },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await parseDashboardBody(request, createApiKeySchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const plaintextKey = `nx_live_${randomBytes(32).toString("hex")}`;
  const keyPrefix = plaintextKey.slice(0, 12);
  const keyHash = createHash("sha256").update(plaintextKey).digest("hex");

  const created = await prisma.apiKey.create({
    data: {
      userId: currentUser.id,
      name: parsed.data.name,
      scope: parsed.data.scope,
      keyPrefix,
      keyHash,
      isActive: true,
    },
    select: SAFE_API_KEY_SELECT,
  });

  return NextResponse.json(
    {
      apiKey: serializeApiKey(created),
      plaintextKey,
    },
    { status: 201 }
  );
}
```

## File: src/app/api/dashboard/overview/route.ts
```typescript
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserDashboardOverview } from "@/lib/crypto-billing";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const overview = await getUserDashboardOverview(currentUser.id);
  if (!overview) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(overview, { status: 200 });
}
```

## File: src/app/api/webhooks/crypto/route.ts
```typescript
import { NextResponse, type NextRequest } from "next/server";
import {
  settleCryptoInvoice,
  verifyCryptoWebhookSignature,
} from "@/lib/crypto-billing";
import {
  cryptoWebhookPayloadSchema,
  getValidationFieldErrors,
} from "@/lib/validators/dashboard";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-nexus-signature");

  if (!verifyCryptoWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 401 }
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  // Validate using already-read rawBody without calling request.json() after text() consumption.
  const validated = cryptoWebhookPayloadSchema.safeParse(parsedJson);
  if (!validated.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: getValidationFieldErrors(validated.error),
      },
      { status: 400 }
    );
  }

  const result = await settleCryptoInvoice({
    invoiceCode: validated.data.invoiceCode,
    txHash: validated.data.txHash,
    amountUsd: validated.data.amountUsd,
    asset: validated.data.asset,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  if (result.idempotent) {
    return NextResponse.json(
      {
        ok: true,
        idempotent: true,
        invoice: result.invoice,
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      idempotent: false,
      invoice: result.invoice,
      user: result.user,
    },
    { status: 200 }
  );
}
```

## File: src/components/auth/auth-shell.tsx
```typescript
import Link from "next/link";
import type { ReactNode } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const AUTH_LABEL_CLASS =
  "block text-start text-sm font-medium text-zinc-200";

export const AUTH_INPUT_CLASS =
  "w-full min-h-11 rounded-lg border border-white/10 bg-[#09090b] ps-3.5 pe-3.5 py-2.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-zinc-100 focus:border-white/30 aria-[invalid=true]:border-red-500/70 sm:text-sm";

export const AUTH_ERROR_CLASS =
  "text-start text-xs font-medium text-red-400";

export const AUTH_SUBMIT_BUTTON_CLASS =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-zinc-100 ps-4 pe-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-75";

export interface AuthApiErrorPayload {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

const VALIDATOR_ERROR_MAP: Record<
  string,
  keyof Dictionary["auth"]["errors"]
> = {
  "Email is too long": "emailTooLong",
  "Valid email is required": "emailInvalid",
  "Name must be at least 2 characters": "nameTooShort",
  "Name must be at most 80 characters": "nameTooLong",
  "Password must be at least 8 characters": "passwordTooShort",
  "Password must be at most 128 characters": "passwordTooLong",
  "Password is required": "passwordRequired",
  "Invalid credentials": "invalidCredentials",
  "An account with this email already exists": "emailExists",
  "Validation failed": "validationFailed",
  "Invalid JSON payload": "validationFailed",
};

/** Translate server/Zod auth validation messages into the active locale dictionary. */
export function mapAuthErrorMessage(
  message: string | undefined,
  errors: Dictionary["auth"]["errors"]
): string | undefined {
  if (!message) return undefined;
  const key = VALIDATOR_ERROR_MAP[message];
  return key ? errors[key] : errors.genericError;
}

/** Resolve a localized top-level error message from an auth API response. */
export function resolveAuthResponseError(
  status: number,
  payload: AuthApiErrorPayload | null,
  errors: Dictionary["auth"]["errors"]
): string {
  if (status === 401) return errors.invalidCredentials;
  if (status === 409) return errors.emailExists;
  if (status === 400) {
    return (
      mapAuthErrorMessage(payload?.error, errors) ?? errors.validationFailed
    );
  }
  return mapAuthErrorMessage(payload?.error, errors) ?? errors.genericError;
}

interface AuthShellProps {
  locale: Locale;
  heading: string;
  subtitle: string;
  brandLabel: string;
  switchPrompt: string;
  switchCta: string;
  switchHref: string;
  headingId: string;
  children: ReactNode;
}

export function AuthShell({
  locale,
  heading,
  subtitle,
  brandLabel,
  switchPrompt,
  switchCta,
  switchHref,
  headingId,
  children,
}: AuthShellProps) {
  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-md flex-col justify-center ps-4 pe-4 py-10 sm:ps-6 sm:pe-6 sm:py-16">
        <section
          aria-labelledby={headingId}
          className="w-full rounded-2xl border border-white/10 bg-[#121215] p-6 sm:p-8"
        >
          <header className="text-start">
            <p className="text-xs font-medium text-zinc-400">{brandLabel}</p>
            <h1
              id={headingId}
              className={cn(
                "mt-2 text-2xl font-semibold text-balance text-zinc-50",
                locale === "fa" ? "leading-snug" : "tracking-tight"
              )}
            >
              {heading}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-pretty text-zinc-400">
              {subtitle}
            </p>
          </header>

          <div className="mt-6">{children}</div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 border-t border-white/10 pt-5 text-center text-sm text-zinc-400">
            <span>{switchPrompt}</span>
            <Link
              href={switchHref}
              className="inline-flex min-h-11 items-center rounded-md ps-1.5 pe-1.5 font-medium text-zinc-100 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              {switchCta}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
```

## File: src/components/auth/login-form.tsx
```typescript
"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_SUBMIT_BUTTON_CLASS,
  mapAuthErrorMessage,
  resolveAuthResponseError,
  type AuthApiErrorPayload,
} from "@/components/auth/auth-shell";
import { QuixLoader } from "@/components/vendor/quix";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";

interface LoginFormProps {
  locale: Locale;
  dict: Dictionary;
}

interface LoginSuccessPayload {
  user?: {
    role?: string;
  };
}

export function LoginForm({ locale, dict }: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const emailId = useId();
  const emailErrorId = useId();
  const passwordId = useId();
  const passwordErrorId = useId();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { fields, errors: errorMessages, login } = dict.auth;
  const emailError = mapAuthErrorMessage(errors.email?.message, errorMessages);
  const passwordError = mapAuthErrorMessage(
    errors.password?.message,
    errorMessages
  );

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      let payload: (AuthApiErrorPayload & LoginSuccessPayload) | null = null;
      try {
        payload = (await response.json()) as AuthApiErrorPayload &
          LoginSuccessPayload;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        if (response.status === 400 && payload?.fieldErrors) {
          const emailFieldError = payload.fieldErrors.email?.[0];
          const passwordFieldError = payload.fieldErrors.password?.[0];
          if (emailFieldError) {
            setError("email", { message: emailFieldError });
          }
          if (passwordFieldError) {
            setError("password", { message: passwordFieldError });
          }
        }

        const resolvedMessage = resolveAuthResponseError(
          response.status,
          payload,
          errorMessages
        );
        setFormError(resolvedMessage);
        toast.error(resolvedMessage);
        return;
      }

      toast.success(login.successToast);
      const role = payload?.user?.role === "ADMIN" ? "ADMIN" : "USER";
      const destination =
        role === "ADMIN" ? `/${locale}/admin` : `/${locale}/dashboard`;
      router.push(destination);
      router.refresh();
    } catch {
      setFormError(errorMessages.networkError);
      toast.error(errorMessages.networkError);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 ps-3.5 pe-3.5 py-3 text-start text-sm text-red-200"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0 text-red-400"
            aria-hidden="true"
          />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={emailId} className={AUTH_LABEL_CLASS}>
          {fields.emailLabel}
        </label>
        <input
          id={emailId}
          type="email"
          dir="ltr"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          required
          placeholder={fields.emailPlaceholder}
          aria-invalid={emailError ? "true" : "false"}
          aria-describedby={emailError ? emailErrorId : undefined}
          className={AUTH_INPUT_CLASS}
          {...register("email")}
        />
        {emailError ? (
          <p id={emailErrorId} className={AUTH_ERROR_CLASS}>
            {emailError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={passwordId} className={AUTH_LABEL_CLASS}>
          {fields.passwordLabel}
        </label>
        <div className="relative" dir="ltr">
          <input
            id={passwordId}
            type={showPassword ? "text" : "password"}
            dir="ltr"
            autoComplete="current-password"
            enterKeyHint="done"
            required
            placeholder={fields.passwordLoginPlaceholder}
            aria-invalid={passwordError ? "true" : "false"}
            aria-describedby={passwordError ? passwordErrorId : undefined}
            className={cn(AUTH_INPUT_CLASS, "pe-12")}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={
              showPassword ? fields.hidePassword : fields.showPassword
            }
            className="absolute inset-y-0 end-0 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-e-lg text-zinc-400 transition-colors hover:text-zinc-100"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {passwordError ? (
          <p id={passwordErrorId} className={AUTH_ERROR_CLASS}>
            {passwordError}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={AUTH_SUBMIT_BUTTON_CLASS}
      >
        {isSubmitting ? (
          <>
            <QuixLoader
              type="dot-sparkle"
              size={20}
              color="#09090b"
              className="shrink-0"
            />
            <span>{login.submitting}</span>
          </>
        ) : (
          <span>{login.submit}</span>
        )}
      </button>
    </form>
  );
}
```

## File: src/components/auth/register-form.tsx
```typescript
"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_SUBMIT_BUTTON_CLASS,
  mapAuthErrorMessage,
  resolveAuthResponseError,
  type AuthApiErrorPayload,
} from "@/components/auth/auth-shell";
import { QuixLoader } from "@/components/vendor/quix";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { registerSchema, type RegisterInput } from "@/lib/validators/auth";

interface RegisterFormProps {
  locale: Locale;
  dict: Dictionary;
}

interface RegisterSuccessPayload {
  user?: {
    role?: string;
  };
}

export function RegisterForm({ locale, dict }: RegisterFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const nameId = useId();
  const nameErrorId = useId();
  const emailId = useId();
  const emailErrorId = useId();
  const passwordId = useId();
  const passwordHintId = useId();
  const passwordErrorId = useId();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const { fields, errors: errorMessages, register: registerCopy } = dict.auth;
  const nameError = mapAuthErrorMessage(errors.name?.message, errorMessages);
  const emailError = mapAuthErrorMessage(errors.email?.message, errorMessages);
  const passwordError = mapAuthErrorMessage(
    errors.password?.message,
    errorMessages
  );

  const onSubmit = async (values: RegisterInput) => {
    setFormError(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      let payload: (AuthApiErrorPayload & RegisterSuccessPayload) | null = null;
      try {
        payload = (await response.json()) as AuthApiErrorPayload &
          RegisterSuccessPayload;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        if (response.status === 400 && payload?.fieldErrors) {
          const nameFieldError = payload.fieldErrors.name?.[0];
          const emailFieldError = payload.fieldErrors.email?.[0];
          const passwordFieldError = payload.fieldErrors.password?.[0];
          if (nameFieldError) {
            setError("name", { message: nameFieldError });
          }
          if (emailFieldError) {
            setError("email", { message: emailFieldError });
          }
          if (passwordFieldError) {
            setError("password", { message: passwordFieldError });
          }
        }

        const resolvedMessage = resolveAuthResponseError(
          response.status,
          payload,
          errorMessages
        );
        setFormError(resolvedMessage);
        toast.error(resolvedMessage);
        return;
      }

      toast.success(registerCopy.successToast);
      const role = payload?.user?.role === "ADMIN" ? "ADMIN" : "USER";
      const destination =
        role === "ADMIN" ? `/${locale}/admin` : `/${locale}/dashboard`;
      router.push(destination);
      router.refresh();
    } catch {
      setFormError(errorMessages.networkError);
      toast.error(errorMessages.networkError);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 ps-3.5 pe-3.5 py-3 text-start text-sm text-red-200"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0 text-red-400"
            aria-hidden="true"
          />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={nameId} className={AUTH_LABEL_CLASS}>
          {fields.nameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          autoComplete="name"
          enterKeyHint="next"
          required
          placeholder={fields.namePlaceholder}
          aria-invalid={nameError ? "true" : "false"}
          aria-describedby={nameError ? nameErrorId : undefined}
          className={AUTH_INPUT_CLASS}
          {...register("name")}
        />
        {nameError ? (
          <p id={nameErrorId} className={AUTH_ERROR_CLASS}>
            {nameError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={emailId} className={AUTH_LABEL_CLASS}>
          {fields.emailLabel}
        </label>
        <input
          id={emailId}
          type="email"
          dir="ltr"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          required
          placeholder={fields.emailPlaceholder}
          aria-invalid={emailError ? "true" : "false"}
          aria-describedby={emailError ? emailErrorId : undefined}
          className={AUTH_INPUT_CLASS}
          {...register("email")}
        />
        {emailError ? (
          <p id={emailErrorId} className={AUTH_ERROR_CLASS}>
            {emailError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={passwordId} className={AUTH_LABEL_CLASS}>
          {fields.passwordLabel}
        </label>
        <p id={passwordHintId} className="text-start text-xs text-zinc-400">
          {fields.passwordHint}
        </p>
        <div className="relative" dir="ltr">
          <input
            id={passwordId}
            type={showPassword ? "text" : "password"}
            dir="ltr"
            autoComplete="new-password"
            enterKeyHint="done"
            minLength={8}
            required
            placeholder={fields.passwordRegisterPlaceholder}
            aria-invalid={passwordError ? "true" : "false"}
            aria-describedby={
              passwordError
                ? `${passwordHintId} ${passwordErrorId}`
                : passwordHintId
            }
            className={cn(AUTH_INPUT_CLASS, "pe-12")}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={
              showPassword ? fields.hidePassword : fields.showPassword
            }
            className="absolute inset-y-0 end-0 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-e-lg text-zinc-400 transition-colors hover:text-zinc-100"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {passwordError ? (
          <p id={passwordErrorId} className={AUTH_ERROR_CLASS}>
            {passwordError}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={AUTH_SUBMIT_BUTTON_CLASS}
      >
        {isSubmitting ? (
          <>
            <QuixLoader
              type="dot-sparkle"
              size={20}
              color="#09090b"
              className="shrink-0"
            />
            <span>{registerCopy.submitting}</span>
          </>
        ) : (
          <span>{registerCopy.submit}</span>
        )}
      </button>
    </form>
  );
}
```

## File: src/components/dashboard/api-keys-panel.tsx
```typescript
"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, Copy, KeyRound, Plus, Shield, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { QuixToggle } from "@/components/vendor/quix";
import type { SafeApiKeyRecord } from "@/lib/crypto-billing";
import type { Dictionary, Direction, Locale } from "@/lib/i18n";
import { API_KEY_SCOPES, type ApiKeyScope } from "@/lib/validators/dashboard";
import { cn } from "@/lib/utils";

interface RevealedKeyState {
  id: string;
  name: string;
  scope: string;
  plaintextKey: string;
}

interface ApiKeysPanelProps {
  locale: Locale;
  dir: Direction;
  copy: Dictionary["dashboard"]["keys"];
  initialKeys: SafeApiKeyRecord[];
}

const SCOPE_BADGE_STYLES: Record<string, string> = {
  INFERENCE: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  AUDIT: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  READ_ONLY: "border-white/15 bg-white/5 text-zinc-300",
};

function formatTimestamp(locale: Locale, isoString: string): string {
  const date = new Date(isoString);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function ApiKeysPanel({
  locale,
  dir,
  copy,
  initialKeys,
}: ApiKeysPanelProps) {
  const router = useRouter();
  const [keys, setKeys] = useState<SafeApiKeyRecord[]>(initialKeys);
  const [name, setName] = useState("");
  const [scope, setScope] = useState<ApiKeyScope>("INFERENCE");
  const [nameError, setNameError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [revealedKey, setRevealedKey] = useState<RevealedKeyState | null>(null);
  const [copied, setCopied] = useState(false);
  const [busyKeyId, setBusyKeyId] = useState<string | null>(null);
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sectionTitleId = useId();
  const formHeadingId = useId();
  const nameInputId = useId();
  const nameErrorId = useId();
  const scopeSelectId = useId();
  const scopeHintId = useId();
  const revealTitleId = useId();

  useEffect(() => {
    setKeys(initialKeys);
  }, [initialKeys]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US"),
    [locale]
  );

  async function handleCreateKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCreating) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError(copy.nameRequired);
      setSubmitError(null);
      nameInputRef.current?.focus();
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setNameError(copy.nameLengthError);
      setSubmitError(null);
      nameInputRef.current?.focus();
      return;
    }

    setNameError(null);
    setSubmitError(null);
    setIsCreating(true);

    try {
      const response = await fetch("/api/dashboard/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, scope }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            apiKey?: SafeApiKeyRecord;
            plaintextKey?: string;
            error?: string;
            fieldErrors?: Record<string, string[] | undefined>;
          }
        | null;

      if (!response.ok || !payload?.apiKey || !payload.plaintextKey) {
        const fieldMsg = payload?.fieldErrors?.name?.[0];
        const errMsg = fieldMsg || payload?.error || copy.createError;
        if (fieldMsg) {
          setNameError(fieldMsg);
          nameInputRef.current?.focus();
        } else {
          setSubmitError(errMsg);
        }
        toast.error(errMsg);
        return;
      }

      setKeys((prev) => [payload.apiKey!, ...prev]);
      setRevealedKey({
        id: payload.apiKey.id,
        name: payload.apiKey.name,
        scope: payload.apiKey.scope,
        plaintextKey: payload.plaintextKey,
      });
      setCopied(false);
      setName("");
      toast.success(copy.createSuccess);
      router.refresh();
    } catch {
      setSubmitError(copy.createError);
      toast.error(copy.createError);
    } finally {
      setIsCreating(false);
    }
  }

  async function handleCopyKey() {
    if (!revealedKey) return;

    let succeeded = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(revealedKey.plaintextKey);
        succeeded = true;
      }
    } catch {
      succeeded = false;
    }

    if (!succeeded) {
      try {
        const area = document.createElement("textarea");
        area.value = revealedKey.plaintextKey;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        succeeded = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        succeeded = false;
      }
    }

    if (!succeeded) {
      toast.error(copy.copyError);
      return;
    }

    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    setCopied(true);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  }

  async function handleToggleKey(apiKey: SafeApiKeyRecord, nextActive: boolean) {
    if (busyKeyId) return;
    setBusyKeyId(apiKey.id);

    const previousKeys = keys;
    setKeys((prev) =>
      prev.map((item) =>
        item.id === apiKey.id ? { ...item, isActive: nextActive } : item
      )
    );

    try {
      const response = await fetch(`/api/dashboard/keys/${apiKey.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { apiKey?: SafeApiKeyRecord; error?: string }
        | null;

      if (!response.ok || !payload?.apiKey) {
        setKeys(previousKeys);
        toast.error(payload?.error || copy.toggleError);
        return;
      }

      setKeys((prev) =>
        prev.map((item) =>
          item.id === apiKey.id ? payload.apiKey! : item
        )
      );
      toast.success(
        payload.apiKey.isActive
          ? copy.toggleSuccessActive
          : copy.toggleSuccessInactive
      );
      router.refresh();
    } catch {
      setKeys(previousKeys);
      toast.error(copy.toggleError);
    } finally {
      setBusyKeyId(null);
    }
  }

  async function handleRevokeKey(keyId: string) {
    if (busyKeyId) return;
    setBusyKeyId(keyId);

    try {
      const response = await fetch(`/api/dashboard/keys/${keyId}`, {
        method: "DELETE",
      });

      const payload = (await response.json().catch(() => null)) as
        | { deleted?: boolean; error?: string }
        | null;

      if (!response.ok || !payload?.deleted) {
        toast.error(payload?.error || copy.revokeError);
        return;
      }

      setKeys((prev) => prev.filter((item) => item.id !== keyId));
      setConfirmRevokeId(null);
      if (revealedKey?.id === keyId) {
        setRevealedKey(null);
      }
      toast.success(copy.revokeSuccess);
      router.refresh();
    } catch {
      toast.error(copy.revokeError);
    } finally {
      setBusyKeyId(null);
    }
  }

  return (
    <section
      aria-labelledby={sectionTitleId}
      className="rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6"
    >
      <div className="mb-6 flex flex-col gap-1 border-b border-white/10 pb-5 text-start">
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-sky-400" aria-hidden="true" />
          <h2
            id={sectionTitleId}
            className="text-lg font-semibold tracking-tight text-zinc-100"
          >
            {copy.title}
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
          {copy.subtitle}
        </p>
      </div>

      <form
        onSubmit={handleCreateKey}
        noValidate
        aria-labelledby={formHeadingId}
        className="mb-6 rounded-xl border border-white/10 bg-[#09090b] p-4 sm:p-5"
      >
        <h3
          id={formHeadingId}
          className="mb-4 text-sm font-semibold text-zinc-200"
        >
          {copy.formTitle}
        </h3>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <div className="space-y-1.5 lg:col-span-5">
            <label
              htmlFor={nameInputId}
              className="block text-xs font-medium text-zinc-300"
            >
              {copy.nameLabel}
            </label>
            <input
              ref={nameInputRef}
              id={nameInputId}
              type="text"
              name="keyName"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (nameError) setNameError(null);
                if (submitError) setSubmitError(null);
              }}
              placeholder={copy.namePlaceholder}
              minLength={2}
              maxLength={60}
              required
              autoComplete="off"
              spellCheck={false}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? nameErrorId : undefined}
              className="min-h-11 w-full rounded-lg border border-white/15 bg-[#121215] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-400/75 transition-colors focus-visible:border-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            />
            {nameError ? (
              <p
                id={nameErrorId}
                role="alert"
                className="text-xs font-medium text-rose-400"
              >
                {nameError}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5 lg:col-span-4">
            <label
              htmlFor={scopeSelectId}
              className="block text-xs font-medium text-zinc-300"
            >
              {copy.scopeLabel}
            </label>
            <select
              id={scopeSelectId}
              name="scope"
              value={scope}
              onChange={(event) => setScope(event.target.value as ApiKeyScope)}
              aria-describedby={scopeHintId}
              className="min-h-11 w-full cursor-pointer rounded-lg border border-white/15 bg-[#121215] px-3 text-sm text-zinc-100 transition-colors focus-visible:border-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              {API_KEY_SCOPES.map((itemScope) => (
                <option key={itemScope} value={itemScope}>
                  {copy.scopes[itemScope].label}
                </option>
              ))}
            </select>
            <p id={scopeHintId} className="text-xs leading-relaxed text-zinc-400">
              {copy.scopes[scope].hint}
            </p>
          </div>

          <div className="lg:col-span-3 lg:pt-[22px]">
            <button
              type="submit"
              disabled={isCreating}
              aria-busy={isCreating}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-sky-400/40 bg-sky-500 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>{isCreating ? copy.submittingButton : copy.submitButton}</span>
            </button>
          </div>
        </div>

        {submitError ? (
          <p role="alert" className="mt-3 text-xs font-medium text-rose-400">
            {submitError}
          </p>
        ) : null}
      </form>

      {revealedKey ? (
        <div
          role="region"
          aria-labelledby={revealTitleId}
          className="mb-6 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1 text-start">
              <div className="flex items-center gap-2 text-emerald-200">
                <Shield className="size-4 shrink-0" aria-hidden="true" />
                <h3 id={revealTitleId} className="text-sm font-semibold">
                  {copy.revealTitle}
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-emerald-100/90">
                {copy.revealWarning}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setRevealedKey(null);
                setCopied(false);
              }}
              aria-label={copy.dismissReveal}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-emerald-400/30 bg-[#09090b]/60 px-2.5 text-xs font-medium text-emerald-100 transition-colors hover:border-emerald-300/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <code
              dir="ltr"
              className="block min-w-0 flex-1 overflow-x-auto rounded-lg border border-emerald-400/30 bg-[#09090b] px-3.5 py-2.5 font-mono text-xs text-emerald-200 select-all sm:text-sm"
            >
              {revealedKey.plaintextKey}
            </code>

            <button
              type="button"
              onClick={handleCopyKey}
              aria-label={`${copy.copyButton} ${revealedKey.name}`}
              className={cn(
                "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300",
                copied
                  ? "border-emerald-400/60 bg-emerald-500 text-zinc-950"
                  : "border-emerald-400/40 bg-[#09090b] text-emerald-100 hover:border-emerald-300"
              )}
            >
              {copied ? (
                <Check className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{copied ? copy.copiedButton : copy.copyButton}</span>
            </button>

            <span role="status" aria-live="polite" className="sr-only">
              {copied ? copy.copiedAnnouncement : ""}
            </span>
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-start">
          <h3 className="text-sm font-semibold text-zinc-200">
            {copy.listHeading} ({numberFormatter.format(keys.length)})
          </h3>
        </div>

        {keys.length === 0 ? (
          <div className="flex min-h-[140px] items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#09090b]/60 p-6 text-center text-sm text-zinc-400">
            {copy.emptyState}
          </div>
        ) : (
          <ul className="space-y-3">
            {keys.map((apiKey) => {
              const isBusy = busyKeyId === apiKey.id;
              const isConfirming = confirmRevokeId === apiKey.id;
              const scopeLabel =
                copy.scopes[apiKey.scope as ApiKeyScope]?.label ?? apiKey.scope;

              return (
                <li
                  key={apiKey.id}
                  className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#09090b] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-2 text-start">
                    <div className="flex flex-wrap items-center gap-2">
                      <bdi
                        dir="auto"
                        className="text-sm font-semibold text-zinc-100"
                      >
                        {apiKey.name}
                      </bdi>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
                          SCOPE_BADGE_STYLES[apiKey.scope] ??
                            SCOPE_BADGE_STYLES.READ_ONLY
                        )}
                      >
                        {scopeLabel}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
                          apiKey.isActive
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-white/15 bg-white/5 text-zinc-400"
                        )}
                      >
                        {apiKey.isActive
                          ? copy.activeBadge
                          : copy.inactiveBadge}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{copy.prefixLabel}</span>
                        <code
                          dir="ltr"
                          className="rounded border border-white/10 bg-[#121215] px-2 py-0.5 font-mono text-zinc-200"
                        >
                          {apiKey.keyPrefix}...
                        </code>
                      </span>

                      <span>
                        {copy.createdLabel}{" "}
                        <span className="text-zinc-300">
                          {formatTimestamp(locale, apiKey.createdAt)}
                        </span>
                      </span>

                      <span>
                        {copy.lastUsedLabel}{" "}
                        <span className="text-zinc-300">
                          {apiKey.lastUsedAt
                            ? formatTimestamp(locale, apiKey.lastUsedAt)
                            : copy.neverUsed}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div
                    dir={dir}
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 sm:justify-end sm:border-t-0 sm:pt-0"
                  >
                    <QuixToggle
                      type="power-gradient"
                      color="#10B981"
                      size={68}
                      checked={apiKey.isActive}
                      onChange={(nextChecked) =>
                        void handleToggleKey(apiKey, nextChecked)
                      }
                      disabled={isBusy}
                      ariaBusy={isBusy}
                      paused={prefersReducedMotion}
                      ariaLabel={`${copy.toggleAriaPrefix} ${apiKey.name}`}
                    />

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleRevokeKey(apiKey.id)}
                          disabled={isBusy}
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-rose-500/45 bg-rose-500/20 px-3 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/30 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                        >
                          {isBusy ? copy.revoking : copy.revokeConfirm}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRevokeId(null)}
                          disabled={isBusy}
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-white/15 bg-[#121215] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-300"
                        >
                          {copy.revokeCancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRevokeId(apiKey.id)}
                        disabled={isBusy}
                        aria-label={`${copy.revokeButton} ${apiKey.name}`}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#121215] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                      >
                        <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{copy.revokeButton}</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
```

## File: src/components/dashboard/dashboard-shell.tsx
```typescript
import Link from "next/link";
import type { ReactNode } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import type { Dictionary, Direction, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
  user: {
    name: string;
    email: string;
    role: string;
    plan: string;
    usagePct: number;
  };
  activeTab?: "overview" | "billing";
  children: ReactNode;
}

export function DashboardShell({
  locale,
  dir,
  dict,
  user,
  activeTab = "overview",
  children,
}: DashboardShellProps) {
  const shellCopy = dict.dashboard.shell;
  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = new Intl.NumberFormat(intlLocale);
  const planLabel =
    shellCopy.plans[user.plan as keyof typeof shellCopy.plans] ?? user.plan;
  const percentSymbol = locale === "fa" ? "٪" : "%";

  return (
    <main
      dir={dir}
      className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-2.5 text-start">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-sky-300">
                <Activity className="size-3.5 shrink-0" aria-hidden="true" />
                {shellCopy.workspaceBadge}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#121215] px-2.5 py-1 text-zinc-200">
                <span>{shellCopy.planPrefix}:</span>
                <bdi dir="ltr" className="font-mono font-semibold text-zinc-100">
                  {planLabel}
                </bdi>
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#121215] px-2.5 py-1 text-zinc-300 tabular-nums">
                <span>{shellCopy.quotaSummaryPrefix}</span>
                <span className="font-semibold text-zinc-100">
                  {numberFormatter.format(user.usagePct)}
                  {percentSymbol}
                </span>
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              {shellCopy.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
              {shellCopy.subtitle}
            </p>
            <p className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <bdi dir="auto" className="font-medium text-zinc-200">
                {user.name}
              </bdi>
              <span aria-hidden="true">·</span>
              <bdi dir="ltr" className="font-mono text-zinc-300">
                {user.email}
              </bdi>
            </p>
          </div>

          <nav
            aria-label={shellCopy.navAriaLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href={`/${locale}/dashboard`}
              aria-current={activeTab === "overview" ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                activeTab === "overview"
                  ? "border-white/15 bg-zinc-100 text-zinc-950"
                  : "border-white/10 bg-[#121215] text-zinc-200 hover:border-white/25 hover:text-zinc-50"
              )}
            >
              {shellCopy.tabOverview}
            </Link>
            <Link
              href={`/${locale}/dashboard/billing`}
              aria-current={activeTab === "billing" ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                activeTab === "billing"
                  ? "border-white/15 bg-zinc-100 text-zinc-950"
                  : "border-white/10 bg-[#121215] text-zinc-200 hover:border-white/25 hover:text-zinc-50"
              )}
            >
              {shellCopy.tabBilling}
            </Link>
            {user.role === "ADMIN" ? (
              <Link
                href={`/${locale}/admin`}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-sm font-medium text-emerald-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                {shellCopy.tabAdmin}
              </Link>
            ) : null}
          </nav>
        </header>

        {children}
      </div>
    </main>
  );
}
```

## File: src/components/dashboard/usage-overview.tsx
```typescript
"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { Coins, Gauge, KeyRound, Zap } from "lucide-react";
import { LineChart } from "@/components/charts/line-chart";
import { Sparkline } from "@/components/charts/sparkline";
import { QuixProgress } from "@/components/vendor/quix";
import { QuixChart } from "@/components/vendor/quix-charts";
import type { UserDashboardOverview } from "@/lib/crypto-billing";
import { LocaleProvider } from "@/lib/beui-i18n";
import {
  splitBidiRuns,
  type Dictionary,
  type Direction,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ENDPOINT_PALETTE = ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"];

function renderBidi(text: string) {
  return splitBidiRuns(text).map((part, idx) =>
    part.isLtr ? (
      <bdi key={idx} dir="ltr" className="inline-block">
        {part.value}
      </bdi>
    ) : (
      part.value
    )
  );
}

function formatUtcShortDate(locale: Locale, isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getLatestSample(values: readonly (number | null)[]): number | null {
  for (let i = values.length - 1; i >= 0; i -= 1) {
    const val = values[i];
    if (typeof val === "number" && Number.isFinite(val)) return val;
  }
  return null;
}

interface UsageOverviewProps {
  locale: Locale;
  dir: Direction;
  copy: Dictionary["dashboard"]["usage"];
  overview: UserDashboardOverview;
}

type ConsumptionMetric = "tokens" | "requests";

export function UsageOverview({
  locale,
  dir,
  copy,
  overview,
}: UsageOverviewProps) {
  const [metric, setMetric] = useState<ConsumptionMetric>("tokens");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const metricHeadingId = useId();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(intlLocale),
    [intlLocale]
  );
  const compactFormatter = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    [intlLocale]
  );

  const dailyCategories = useMemo(
    () =>
      overview.dailySeries.map((point) =>
        formatUtcShortDate(locale, point.date)
      ),
    [overview.dailySeries, locale]
  );

  const lineSeries = useMemo(
    () =>
      metric === "tokens"
        ? [
            {
              id: "tokens",
              name: copy.tokensSeriesName,
              color: "#38BDF8",
              values: overview.dailySeries.map((point) => point.tokens),
            },
          ]
        : [
            {
              id: "requests",
              name: copy.requestsSeriesName,
              color: "#8B5CF6",
              values: overview.dailySeries.map((point) => point.requests),
            },
          ],
    [
      metric,
      overview.dailySeries,
      copy.tokensSeriesName,
      copy.requestsSeriesName,
    ]
  );

  const endpointChartData = useMemo(() => {
    if (overview.endpointDistribution.length === 0) return null;
    const slices = overview.endpointDistribution.map((item, idx) => ({
      label: `\u200E${item.endpoint}`,
      value: item.tokens,
      color: ENDPOINT_PALETTE[idx % ENDPOINT_PALETTE.length],
    }));

    return {
      title: copy.endpointsTitle,
      subtitle: copy.endpointsChartSubtitle,
      total: compactFormatter.format(overview.summary.loggedTokens14d),
      totalLabel: copy.endpointsTotalLabel,
      suffix: ` ${copy.endpointsCountSuffix}`,
      slices,
    };
  }, [
    overview.endpointDistribution,
    overview.summary.loggedTokens14d,
    copy.endpointsTitle,
    copy.endpointsChartSubtitle,
    copy.endpointsTotalLabel,
    copy.endpointsCountSuffix,
    compactFormatter,
  ]);

  const localeMessages = useMemo(
    () => ({
      sparkline: copy.sparklineMessages,
      lineChart: {
        label: copy.lineLabels.label,
        loading: copy.lineLabels.loading,
        loadingStatus: copy.lineLabels.loadingStatus,
        inspect: copy.lineLabels.inspect,
      },
      xyChart: {
        noData: copy.lineLabels.noData,
        missing: copy.lineLabels.missing,
        dataCaption: copy.lineLabels.dataCaption,
        category: copy.lineLabels.category,
        total: copy.lineLabels.total,
        series: copy.lineLabels.series,
        seriesValue: copy.lineLabels.seriesValue,
        totalValue: copy.lineLabels.totalValue,
      },
    }),
    [copy.sparklineMessages, copy.lineLabels]
  );

  const percentSymbol = locale === "fa" ? "٪" : "%";
  const remainingTokens = Math.max(
    0,
    overview.summary.tokenQuota - overview.summary.tokensUsed
  );
  const latestTokensSample = getLatestSample(overview.sparklines.tokens);
  const latestLatencySample = getLatestSample(overview.sparklines.latency);
  const latestRequestsSample = getLatestSample(overview.sparklines.requests);

  return (
    <LocaleProvider locale={intlLocale} messages={localeMessages}>
      <section aria-label={copy.sectionAriaLabel} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121215] p-5">
            <div className="space-y-2 text-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-zinc-300">
                  {copy.kpiTokensTitle}
                </h2>
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-sky-500/25 bg-sky-500/10 text-sky-300">
                  <Zap className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
                {compactFormatter.format(overview.summary.tokensUsed)}
              </p>
              <p className="text-xs text-zinc-400 tabular-nums">
                {copy.kpiTokensOf}{" "}
                {compactFormatter.format(overview.summary.tokenQuota)} (
                {numberFormatter.format(overview.summary.usagePct)}
                {percentSymbol})
              </p>
            </div>
            <div className="space-y-2">
              <Sparkline
                data={overview.sparklines.tokens}
                labels={dailyCategories}
                label={copy.sparkTokensLabel}
                variant="area"
                color="#38BDF8"
                height={40}
                formatValue={(value) =>
                  `${numberFormatter.format(Math.round(value))} ${copy.tokUnit}`
                }
                messages={copy.sparklineMessages}
              />
              <p className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                <span>{copy.sparkLatestPrefix}</span>
                <span className="font-medium text-zinc-200 tabular-nums">
                  {latestTokensSample !== null
                    ? `${numberFormatter.format(Math.round(latestTokensSample))} ${copy.tokUnit}`
                    : "—"}
                </span>
              </p>
            </div>
          </article>

          <article className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121215] p-5">
            <div className="space-y-2 text-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-zinc-300">
                  {copy.kpiLatencyTitle}
                </h2>
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-300">
                  <Gauge className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
                {numberFormatter.format(overview.summary.avgLatencyMs)}{" "}
                <span className="text-sm font-normal text-zinc-400">
                  {copy.kpiLatencyUnit}
                </span>
              </p>
              <p className="text-xs text-zinc-400">{copy.kpiLatencyHint}</p>
            </div>
            <div className="space-y-2">
              <Sparkline
                data={overview.sparklines.latency}
                labels={dailyCategories}
                label={copy.sparkLatencyLabel}
                variant="area"
                color="#F59E0B"
                height={40}
                invertDelta
                formatValue={(value) =>
                  `${numberFormatter.format(Math.round(value))} ${copy.kpiLatencyUnit}`
                }
                messages={copy.sparklineMessages}
              />
              <p className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                <span>{copy.sparkLatestPrefix}</span>
                <span className="font-medium text-zinc-200 tabular-nums">
                  {latestLatencySample !== null
                    ? `${numberFormatter.format(Math.round(latestLatencySample))} ${copy.kpiLatencyUnit}`
                    : "—"}
                </span>
              </p>
            </div>
          </article>

          <article className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121215] p-5">
            <div className="space-y-2 text-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-zinc-300">
                  {copy.kpiKeysTitle}
                </h2>
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                  <KeyRound className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
                {numberFormatter.format(overview.summary.activeApiKeys)}
              </p>
              <p className="text-xs text-zinc-400 tabular-nums">
                {copy.kpiKeysActiveOf}{" "}
                {numberFormatter.format(overview.summary.totalApiKeys)} ·{" "}
                {copy.kpiKeysHint}
              </p>
            </div>
            <div className="space-y-2">
              <Sparkline
                data={overview.sparklines.requests}
                labels={dailyCategories}
                label={copy.sparkRequestsLabel}
                variant="area"
                color="#10B981"
                height={40}
                formatValue={(value) =>
                  `${numberFormatter.format(Math.round(value))} ${copy.reqUnit}`
                }
                messages={copy.sparklineMessages}
              />
              <p className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                <span>{copy.sparkLatestPrefix}</span>
                <span className="font-medium text-zinc-200 tabular-nums">
                  {latestRequestsSample !== null
                    ? `${numberFormatter.format(Math.round(latestRequestsSample))} ${copy.reqUnit}`
                    : "—"}
                </span>
              </p>
            </div>
          </article>
        </div>

        <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 text-start">
              <h2
                id={metricHeadingId}
                className="text-base font-semibold tracking-tight text-zinc-100"
              >
                {copy.chartTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {overview.summary.loggedTokens14d > 0
                  ? copy.chartSubtitle
                  : copy.chartEmptyHint}
              </p>
            </div>

            <div
              role="group"
              aria-labelledby={metricHeadingId}
              className="inline-flex shrink-0 rounded-lg border border-white/10 bg-[#09090b] p-1"
            >
              <button
                type="button"
                onClick={() => setMetric("tokens")}
                aria-pressed={metric === "tokens"}
                className={cn(
                  "min-h-11 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                  metric === "tokens"
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-300 hover:text-zinc-100"
                )}
              >
                {copy.metricTokens}
              </button>
              <button
                type="button"
                onClick={() => setMetric("requests")}
                aria-pressed={metric === "requests"}
                className={cn(
                  "min-h-11 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                  metric === "requests"
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-300 hover:text-zinc-100"
                )}
              >
                {copy.metricRequests}
              </button>
            </div>
          </div>

          <div className="min-w-0 w-full">
            <LineChart
              series={lineSeries}
              categories={dailyCategories}
              variant="area"
              curve="monotone"
              label={copy.chartTitle}
              labels={copy.lineLabels}
              formatValue={(value) =>
                `${numberFormatter.format(Math.round(value))} ${
                  metric === "tokens" ? copy.tokUnit : copy.reqUnit
                }`
              }
              formatTick={(value) => compactFormatter.format(value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 text-start">
                <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                  {copy.quotaTitle}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {copy.quotaSubtitle}
                </p>
              </div>
              <Link
                href={`/${locale}/dashboard/billing`}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 text-xs font-medium text-sky-300 transition-colors hover:border-sky-400/50 hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <Coins className="size-3.5 shrink-0" aria-hidden="true" />
                {copy.upgradeCta}
              </Link>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
              <QuixProgress
                type="half-arc"
                dir={dir}
                value={overview.summary.usagePct}
                color="#38BDF8"
                size={280}
                paused={prefersReducedMotion}
                details={[
                  "\u200E",
                  `${numberFormatter.format(overview.summary.usagePct)}${percentSymbol} · ${copy.quotaUsedLabel}`,
                ]}
                className="max-w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-start">
              <div className="rounded-xl border border-white/10 bg-[#09090b] p-3">
                <p className="text-xs text-zinc-400">{copy.quotaUsedLabel}</p>
                <p className="mt-1 text-base font-semibold text-zinc-100 tabular-nums">
                  {numberFormatter.format(overview.summary.tokensUsed)}{" "}
                  <span className="text-xs font-medium text-sky-300">
                    ({numberFormatter.format(overview.summary.usagePct)}
                    {percentSymbol})
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#09090b] p-3">
                <p className="text-xs text-zinc-400">
                  {copy.quotaRemainingLabel}
                </p>
                <p className="mt-1 text-base font-semibold text-emerald-300 tabular-nums">
                  {numberFormatter.format(remainingTokens)}
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-7">
            <div className="mb-4 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.endpointsTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {copy.endpointsSubtitle}
              </p>
            </div>

            {endpointChartData === null ? (
              <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#09090b]/60 p-6 text-center text-sm text-zinc-400">
                {copy.endpointsEmpty}
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                <div className="flex min-w-0 justify-center md:col-span-7">
                  <QuixChart
                    type="spend-doughnut"
                    size={360}
                    paused={prefersReducedMotion}
                    data={endpointChartData}
                    className="w-full max-w-[360px]"
                  />
                </div>

                <ul className="space-y-2.5 md:col-span-5">
                  {overview.endpointDistribution.map((item, idx) => {
                    const color =
                      ENDPOINT_PALETTE[idx % ENDPOINT_PALETTE.length];
                    return (
                      <li
                        key={item.endpoint}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <bdi
                            dir="ltr"
                            className="truncate font-mono text-xs text-zinc-200"
                          >
                            {item.endpoint}
                          </bdi>
                        </div>
                        <div className="shrink-0 text-end tabular-nums">
                          <p className="text-xs font-semibold text-zinc-100">
                            {numberFormatter.format(item.sharePct)}
                            {percentSymbol}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {renderBidi(
                              `${compactFormatter.format(item.tokens)} ${copy.endpointsCountSuffix}`
                            )}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    </LocaleProvider>
  );
}
```

## File: src/components/locale-switcher.tsx
```typescript
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import {
  defaultLocale,
  getDictionary,
  isValidLocale,
  locales,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LocaleSwitcherProps {
  currentLocale?: Locale;
  ariaLabel?: string;
  labels?: Record<Locale, string>;
  className?: string;
}

function buildLocalizedPath(pathname: string, targetLocale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return `/${targetLocale}`;
  }

  if (isValidLocale(segments[0])) {
    const rest = segments.slice(1).join("/");
    return rest ? `/${targetLocale}/${rest}` : `/${targetLocale}`;
  }

  return `/${targetLocale}/${segments.join("/")}`;
}

export function LocaleSwitcher({
  currentLocale,
  ariaLabel,
  labels,
  className,
}: LocaleSwitcherProps) {
  const pathname = usePathname() || `/${defaultLocale}`;
  const firstSegment = pathname.split("/").filter(Boolean)[0] ?? "";
  const activeLocale: Locale =
    currentLocale ?? (isValidLocale(firstSegment) ? firstSegment : defaultLocale);

  const fallbackSwitcher = getDictionary(activeLocale).switcher;
  const resolvedAriaLabel = ariaLabel ?? fallbackSwitcher.label;
  const resolvedLabels: Record<Locale, string> = labels ?? {
    fa: fallbackSwitcher.fa,
    en: fallbackSwitcher.en,
  };

  return (
    <nav
      aria-label={resolvedAriaLabel}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border-control bg-surface p-1",
        className
      )}
    >
      <Languages
        className="ms-2 me-1 size-4 shrink-0 text-muted"
        aria-hidden="true"
      />
      {locales.map((targetLocale) => {
        const isActive = activeLocale === targetLocale;
        return (
          <Link
            key={targetLocale}
            href={buildLocalizedPath(pathname, targetLocale)}
            hrefLang={targetLocale}
            lang={targetLocale}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-9 items-center justify-center rounded-full ps-3 pe-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-zinc-100 text-zinc-950"
                : "text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50"
            )}
          >
            {resolvedLabels[targetLocale]}
          </Link>
        );
      })}
    </nav>
  );
}
```

## File: src/lib/hooks/use-controllable.ts
```typescript
"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * A value that is controlled when `value` is defined and uncontrolled
 * otherwise. Returns the current value, a setter whose identity never changes,
 * and the raw internal setter for callers that resolve state during render.
 *
 * The setter calls `onChange` only when the value actually changes, so a
 * consumer is never told about a no-op.
 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
) {
  const [internal, setInternal] = useState(defaultValue);
  const latest = useRef({ value, internal, onChange });
  useLayoutEffect(() => {
    latest.current = { value, internal, onChange };
  });
  const set = useCallback((next: T) => {
    const current = latest.current;
    if (current.value === undefined) setInternal(next);
    if ((current.value === undefined ? current.internal : current.value) !== next)
      current.onChange?.(next);
  }, []);
  return [value === undefined ? internal : value, set, setInternal] as const;
}
```

## File: src/lib/hooks/use-dismiss.ts
```typescript
"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import {
  inLayerAbove,
  inOtherLayer,
  type Layer,
  openLayer,
  ownsEscape,
} from "@/lib/layers";

/**
 * What the dismissing gesture does to the control it landed on.
 *
 * `"pass-through"` is the platform norm (native popover light-dismiss): the
 * tap closes the overlay *and* activates whatever was under it. Use
 * `"consume"` where the open overlay sits over or beside controls that would
 * be costly to trigger by accident - the dismissal then swallows the
 * activation too, so the gesture only closes.
 */
export type DismissBehavior = "pass-through" | "consume";

/** What closed the overlay: Escape, a pointerdown outside it, or focus leaving it. */
export type DismissReason = "escape" | "pointer" | "focus";

export interface DismissOptions {
  /** Default `"pass-through"`. */
  behavior?: DismissBehavior;
  /** Dismiss on Escape as well. Default true. */
  escape?: boolean;
  /** Dismiss when focus moves outside, as a combobox does on Tab. Default false. */
  focusOutside?: boolean;
  /**
   * Dismiss on a pointerdown outside. Default true. Turn it off for an overlay
   * whose own backdrop handles presses and only needs Escape and layering.
   */
  outsidePress?: boolean;
  /** Return true for an outside target that should *not* dismiss. */
  ignore?: (target: Element) => boolean;
  /**
   * Element other overlays treat as part of this layer for outside presses
   * and focus traps. When set, the layer uses this element alone.
   * Default: the elements matched by `ref` and `ignore`.
   */
  layerRef?: RefObject<HTMLElement | SVGElement | null>;
}

// preventDefault on pointerdown does not suppress the click that follows, so
// consuming a gesture means swallowing that click itself. The swallower
// deliberately outlives the effect that installed it - the dismissal it
// belongs to has already unmounted or re-rendered by the time the click lands.
// It releases on that click, or on the next gesture if the pointer is dragged
// away and no click ever arrives, so it can never eat a later one. A keydown
// releases it too: a gesture that ends with neither a click nor a cancel would
// otherwise leave it armed, and the click Enter synthesizes on some focused
// control is not the one this dismissal was owed.
function consumeActivation(source: Event) {
  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    release();
  };
  const restart = (event: Event) => {
    if (event !== source) release();
  };
  const release = () => {
    window.removeEventListener("click", swallow, true);
    window.removeEventListener("pointerdown", restart, true);
    window.removeEventListener("pointercancel", restart, true);
    window.removeEventListener("keydown", release, true);
  };
  window.addEventListener("click", swallow, true);
  window.addEventListener("pointerdown", restart, true);
  window.addEventListener("pointercancel", restart, true);
  window.addEventListener("keydown", release, true);
}

/**
 * Close an open overlay on Escape or a pointerdown outside `ref`. Pass `null`
 * for `ref` when what counts as inside isn't one element, and say so with
 * `ignore` instead.
 *
 * The pointerdown listener is capture-phase: a bubble-phase one is blinded by
 * any handler in between that stops propagation, and an overlay cannot know
 * what it is layered over.
 *
 * Each open dismissal is a layer in `lib/layers.ts`, so only the innermost
 * open overlay answers Escape (a menu inside a drawer closes, the drawer
 * stays), and a drawer's focus trap leaves focus in a menu it portaled out.
 * Pass `layerRef` when other overlays should recognize a different boundary.
 * The hook still uses `ref` and `ignore` for its own dismissal checks.
 */
export function useDismiss(
  open: boolean,
  onDismiss: (reason: DismissReason) => void,
  ref: RefObject<HTMLElement | SVGElement | null> | null,
  {
    behavior = "pass-through",
    escape: dismissOnEscape = true,
    focusOutside = false,
    outsidePress = true,
    ignore,
    layerRef,
  }: DismissOptions = {},
) {
  // Read through refs, so a callback rebuilt each render neither re-binds the
  // listeners nor moves this layer to the top of the stack.
  const dismissRef = useRef(onDismiss);
  const ignoreRef = useRef(ignore);
  useLayoutEffect(() => {
    dismissRef.current = onDismiss;
    ignoreRef.current = ignore;
  });

  useEffect(() => {
    if (!open) return;
    const inside = (target: Node) =>
      Boolean(ref?.current?.contains(target)) ||
      (target instanceof Element && Boolean(ignoreRef.current?.(target)));
    const layer: Layer = {
      contains: layerRef
        ? (target) => Boolean(layerRef.current?.contains(target))
        : inside,
      escape: dismissOnEscape,
    };
    const closeLayer = openLayer(layer);
    const onKey = (event: KeyboardEvent) => {
      if (!dismissOnEscape || event.key !== "Escape" || !ownsEscape(layer, event)) return;
      event.preventDefault();
      dismissRef.current("escape");
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target || inside(target)) return;
      // A press in an overlay opened on top of this one (a tooltip or menu
      // portaled to the body) belongs to that overlay, not outside this one.
      if (inLayerAbove(layer, target)) return;
      // Outside this overlay, but inside another open one: the gesture is
      // that overlay's to answer, and swallowing its click from behind would
      // cost the user the control they actually aimed at.
      if (behavior === "consume" && !inOtherLayer(layer, target, { traps: false })) {
        consumeActivation(event);
      }
      dismissRef.current("pointer");
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Node && !inside(target)) dismissRef.current("focus");
    };
    window.addEventListener("keydown", onKey);
    if (outsidePress) window.addEventListener("pointerdown", onPointer, true);
    if (focusOutside) window.addEventListener("focusin", onFocus);
    return () => {
      closeLayer();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("focusin", onFocus);
    };
  }, [open, ref, behavior, dismissOnEscape, focusOutside, outsidePress, layerRef]);
}
```

## File: src/lib/hooks/use-hover-capable.ts
```typescript
"use client";

import { useEffect, useState } from "react";

/**
 * Returns true only on devices that have a true hover (mouse / trackpad).
 * Touch devices fire phantom `:hover` on tap that sticks until tap-elsewhere
 * - gate hover-only effects (scale lifts, magnetic pulls) behind this.
 */
export function useHoverCapable() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  return canHover;
}
```

## File: src/lib/hooks/use-hover-gesture.ts
```typescript
"use client";

import { useMemo, useRef } from "react";
import { isHoveringPointer } from "@/lib/touch";

interface BoundaryEvent {
  pointerId: number;
  pointerType: string;
  buttons: number;
}

export interface HoverGesture {
  /** True when this enter starts a hover: the pointer arrived resting, not pressing. */
  enter: (event: BoundaryEvent) => boolean;
  /** True when this leave ends a hover that entered as one. */
  leave: (event: BoundaryEvent) => boolean;
}

/**
 * Pairs a surface's enter with its leave, per pointer.
 *
 * `isHoveringPointer` answers the question the *enter* asks - is this pointer
 * resting on the surface or pressing it - and both boundary cases go wrong if
 * the leave is asked the same question again:
 *
 * - A pen with no hover never rests. It arrives in contact, taps, and the spec
 *   then requires its boundary events after `pointerup`, so the leave carries
 *   `buttons: 0` and reads as a mouse gliding off. Hover teardown then undid
 *   the tap - the panel the pen had just opened closed under it.
 * - A mouse pressed on the surface and dragged off leaves with `buttons: 1`.
 *   Skipping teardown there strands the surface open: the release happens
 *   outside, and no second leave ever comes.
 *
 * So the state a hover holds is released by the pointer that took it, whatever
 * the buttons say at the boundary, and a pointer that arrived in contact never
 * took it in the first place. Contact is the exception tracked here, not
 * hover: a leave from a pointer this surface never saw enter - mounted under
 * the cursor, say - still counts, since the alternative is state with no way
 * out.
 */
export function useHoverGesture(): HoverGesture {
  const contact = useRef(new Set<number>());

  return useMemo(
    () => ({
      enter: (event) => {
        if (isHoveringPointer(event)) {
          contact.current.delete(event.pointerId);
          return true;
        }
        contact.current.add(event.pointerId);
        return false;
      },
      leave: (event) => {
        const arrivedInContact = contact.current.delete(event.pointerId);
        return !arrivedInContact && event.pointerType !== "touch";
      },
    }),
    [],
  );
}
```

## File: src/lib/hooks/use-tap-gesture.ts
```typescript
"use client";

import { useMemo, useRef } from "react";

/** What a pointerdown recorded, read back by the click that ends its gesture. */
export interface TapRecord<S> {
  /** Which input started the gesture. */
  pointerType: string;
  /** What the surface was showing when it started. */
  state: S;
}

export interface TapGesture<S> {
  /** Record the gesture a pointerdown starts, with the state it starts in. */
  start: (event: { pointerType: string }, state: S) => void;
  /** Read the record and clear it. `null` when no pointer is behind this click. */
  take: () => TapRecord<S> | null;
  /** Drop the record: this gesture will never spend it on a click. */
  drop: () => void;
}

/**
 * The pointer gesture behind a click, recorded where the click cannot report
 * it. A `click` carries no `pointerType` in the engines that matter, so the
 * `pointerdown` before it is the only thing that says which input activated
 * the control - and whether one did at all, since keyboard activation
 * synthesizes a click with no pointer behind it.
 *
 * State goes in with the record because a click reports that no better: a
 * browser that focuses a control on contact can open the very panel the tap
 * was meant to open, and reading "is it open" at click time then undoes it.
 * What the gesture started against is what it acts on.
 *
 * The record is spent by one click and dropped by everything else, because a
 * record that outlives its gesture is worse than none:
 *
 * - A scroll or an OS gesture takes the touch away - `pointercancel`, no click
 *   ever - and the finger would sit in the record until some later click.
 * - That later click is often `Enter` on a keyboard, which arrives with no
 *   pointerdown of its own and would inherit the abandoned finger. A keydown
 *   is the start of a keyboard activation and never part of a tap, so it drops
 *   the record too.
 *
 * Both ends have to be wired by the surface: `drop` on `onPointerCancel` and
 * on `onKeyDown`.
 */
export function useTapGesture<S>(): TapGesture<S> {
  const record = useRef<TapRecord<S> | null>(null);

  return useMemo(
    () => ({
      start: (event, state) => {
        record.current = { pointerType: event.pointerType, state };
      },
      take: () => {
        const spent = record.current;
        record.current = null;
        return spent;
      },
      drop: () => {
        record.current = null;
      },
    }),
    [],
  );
}
```

## File: src/lib/validators/admin.ts
```typescript
import { z } from "zod";
export { parseAuthBody as parseAdminBody } from "@/lib/validators/auth";

export const ADMIN_ROLES = ["USER", "ADMIN"] as const;
export const ADMIN_PLANS = ["STARTER", "PRO", "ENTERPRISE"] as const;
export const SYSTEM_FLAG_KEYS = [
  "crypto_webhooks_enabled",
  "edge_autoscaling",
] as const;

export const MIN_TOKEN_QUOTA = 10_000;
export const MAX_TOKEN_QUOTA = 500_000_000;

export const updateUserSchema = z
  .object({
    role: z.enum(ADMIN_ROLES).optional(),
    plan: z.enum(ADMIN_PLANS).optional(),
    tokenQuota: z
      .number()
      .int("Token quota must be an integer")
      .min(MIN_TOKEN_QUOTA, `Minimum token quota is ${MIN_TOKEN_QUOTA}`)
      .max(MAX_TOKEN_QUOTA, `Maximum token quota is ${MAX_TOKEN_QUOTA}`)
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.role !== undefined ||
      data.plan !== undefined ||
      data.tokenQuota !== undefined,
    {
      message: "At least one field (role, plan, or tokenQuota) is required",
    }
  );

export const toggleFlagSchema = z
  .object({
    key: z.enum(SYSTEM_FLAG_KEYS),
    enabled: z.boolean(),
  })
  .strict();

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ToggleFlagInput = z.infer<typeof toggleFlagSchema>;
```

## File: src/lib/validators/auth.ts
```typescript
import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email is too long")
  .pipe(z.email("Valid email is required"));

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters"),
  email: emailField,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/** Extract normalized field error lists from a Zod v4 validation error. */
export function getValidationFieldErrors(
  error: z.ZodError
): Record<string, string[] | undefined> {
  return z.flattenError(error).fieldErrors;
}

/** Parse and validate a JSON request body against a Zod schema. */
export async function parseAuthBody<T>(
  request: Request,
  schema: z.ZodType<T>
): Promise<
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    }
> {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return { ok: false, error: "Invalid JSON payload" };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Validation failed",
      fieldErrors: getValidationFieldErrors(parsed.error),
    };
  }

  return { ok: true, data: parsed.data };
}
```

## File: src/lib/validators/dashboard.ts
```typescript
import { z } from "zod";
export {
  getValidationFieldErrors,
  parseAuthBody as parseDashboardBody,
} from "@/lib/validators/auth";

export const API_KEY_SCOPES = ["INFERENCE", "AUDIT", "READ_ONLY"] as const;
export const BILLABLE_PLANS = ["PRO", "ENTERPRISE"] as const;
export const CRYPTO_ASSETS = ["USDT", "USDC"] as const;
export const CRYPTO_NETWORKS = ["TRC-20", "ERC-20"] as const;

export const createApiKeySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Key name must be at least 2 characters")
      .max(60, "Key name must be at most 60 characters"),
    scope: z.enum(API_KEY_SCOPES).default("INFERENCE"),
  })
  .strict();

export const updateApiKeySchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export const cryptoCheckoutSchema = z
  .object({
    plan: z.enum(BILLABLE_PLANS),
    asset: z.enum(CRYPTO_ASSETS),
    network: z.enum(CRYPTO_NETWORKS).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.network) return;
    const expectedNetwork = data.asset === "USDT" ? "TRC-20" : "ERC-20";
    if (data.network !== expectedNetwork) {
      ctx.addIssue({
        code: "custom",
        path: ["network"],
        message: `${data.asset} requires ${expectedNetwork} network`,
      });
    }
  });

export const cryptoWebhookPayloadSchema = z
  .object({
    event: z.enum(["invoice.confirmed", "invoice.settled"]).default("invoice.confirmed"),
    invoiceCode: z.string().trim().min(3, "Invalid invoice code").max(64),
    txHash: z
      .string()
      .trim()
      .regex(/^(0x)?[a-fA-F0-9]{16,128}$/, "Invalid transaction hash"),
    amountUsd: z.number().int().positive().optional(),
    asset: z.enum(CRYPTO_ASSETS).optional(),
  })
  .strict();

export const simulateCryptoWebhookSchema = z
  .object({
    invoiceId: z.string().trim().min(1).max(64).optional(),
    invoiceCode: z.string().trim().min(3).max(64).optional(),
  })
  .strict()
  .refine(
    (data) => Boolean(data.invoiceId || data.invoiceCode),
    { message: "Either invoiceId or invoiceCode is required" }
  );

export type ApiKeyScope = (typeof API_KEY_SCOPES)[number];
export type BillablePlan = (typeof BILLABLE_PLANS)[number];
export type CryptoAsset = (typeof CRYPTO_ASSETS)[number];
export type CryptoNetwork = (typeof CRYPTO_NETWORKS)[number];
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type UpdateApiKeyInput = z.infer<typeof updateApiKeySchema>;
export type CryptoCheckoutInput = z.infer<typeof cryptoCheckoutSchema>;
export type CryptoWebhookPayload = z.infer<typeof cryptoWebhookPayloadSchema>;
export type SimulateCryptoWebhookInput = z.infer<typeof simulateCryptoWebhookSchema>;
```

## File: src/lib/admin-metrics.ts
```typescript
import { SAFE_USER_SELECT } from "@/lib/auth";
import { prisma } from "@/lib/db";

const PLAN_MONTHLY_PRICE_USD: Record<string, number> = {
  STARTER: 0,
  PRO: 49,
  ENTERPRISE: 199,
};

const REQUIRED_SYSTEM_FLAGS = [
  "crypto_webhooks_enabled",
  "edge_autoscaling",
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 14;
const UPTIME_SLOTS = 30;
const LATENCY_BUCKET_WIDTH_MS = 40;
const LATENCY_MIN_MS = 40;
const LATENCY_MAX_MS = 320;

export type UptimeStatusKey =
  | "operational"
  | "degraded"
  | "outage"
  | "maintenance"
  | "unknown";

export interface DailyVolumePoint {
  date: string;
  tokens: number;
  requests: number;
  avgLatencyMs: number;
}

export interface LatencyProfileBin {
  id: string;
  priceLow: number;
  priceHigh: number;
  volume: number;
}

export interface UptimePeriodSlot {
  id: string;
  index: number;
  timestamp: string;
  status: UptimeStatusKey;
  requests: number;
  errors: number;
  avgLatencyMs: number;
}

export interface RevenuePeriodPoint {
  date: string;
  confirmedUsd: number;
  pendingUsd: number;
}

export interface PaymentAssetShare {
  asset: string;
  amountUsd: number;
  count: number;
  sharePct: number;
}

export interface AdminUserSummary {
  id: string;
  email: string;
  name: string;
  role: string;
  plan: string;
  tokenQuota: number;
  tokensUsed: number;
  apiKeysCount: number;
  invoicesCount: number;
  createdAt: string;
}

export interface AdminFlagState {
  key: string;
  enabled: boolean;
  updatedAt: string;
}

export interface AdminInvoiceSummary {
  id: string;
  invoiceCode: string;
  userEmail: string;
  userName: string;
  plan: string;
  amountUsd: number;
  asset: string;
  network: string;
  status: string;
  confirmedAt: string | null;
  createdAt: string;
}

export interface AdminOverviewMetrics {
  summary: {
    totalUsers: number;
    activeUsers: number;
    totalTokens: number;
    loggedTokens14d: number;
    loggedRequests14d: number;
    avgLatencyMs: number;
    mrrUsd: number;
    confirmedCryptoUsd: number;
    pendingCryptoUsd: number;
    uptimePct: number;
    activeApiKeys: number;
  };
  dailyVolume: DailyVolumePoint[];
  latencyBins: LatencyProfileBin[];
  uptimeHistory: UptimePeriodSlot[];
  revenueSeries: RevenuePeriodPoint[];
  assetShares: PaymentAssetShare[];
  users: AdminUserSummary[];
  flags: AdminFlagState[];
  recentInvoices: AdminInvoiceSummary[];
}

function toUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function buildDailyVolume(
  logs: Array<{ tokens: number; latencyMs: number; createdAt: Date }>,
  todayStart: Date,
): DailyVolumePoint[] {
  const buckets = new Map<
    string,
    { tokens: number; requests: number; latencySum: number }
  >();

  for (let offset = WINDOW_DAYS - 1; offset >= 0; offset -= 1) {
    const dayDate = new Date(todayStart.getTime() - offset * DAY_MS);
    buckets.set(toUtcDateKey(dayDate), {
      tokens: 0,
      requests: 0,
      latencySum: 0,
    });
  }

  for (const log of logs) {
    const key = toUtcDateKey(log.createdAt);
    const entry = buckets.get(key);
    if (!entry) continue;
    entry.tokens += log.tokens;
    entry.requests += 1;
    entry.latencySum += log.latencyMs;
  }

  return Array.from(buckets.entries()).map(([date, stats]) => ({
    date,
    tokens: stats.tokens,
    requests: stats.requests,
    avgLatencyMs:
      stats.requests > 0 ? Math.round(stats.latencySum / stats.requests) : 0,
  }));
}

function buildLatencyBins(
  logs: Array<{ latencyMs: number }>,
): LatencyProfileBin[] {
  const bucketCount = Math.floor(
    (LATENCY_MAX_MS - LATENCY_MIN_MS) / LATENCY_BUCKET_WIDTH_MS,
  );
  const counts = new Array<number>(bucketCount).fill(0);

  for (const log of logs) {
    const clamped = Math.max(
      LATENCY_MIN_MS,
      Math.min(LATENCY_MAX_MS - 1, log.latencyMs),
    );
    const index = Math.floor(
      (clamped - LATENCY_MIN_MS) / LATENCY_BUCKET_WIDTH_MS,
    );
    if (index >= 0 && index < counts.length) {
      counts[index] += 1;
    }
  }

  return counts.map((volume, index) => {
    const priceLow = LATENCY_MIN_MS + index * LATENCY_BUCKET_WIDTH_MS;
    const priceHigh = priceLow + LATENCY_BUCKET_WIDTH_MS;
    return {
      id: `lat-${priceLow}-${priceHigh}`,
      priceLow,
      priceHigh,
      volume,
    };
  });
}

function buildUptimeHistory(
  logs: Array<{ statusCode: number; latencyMs: number; createdAt: Date }>,
  windowStart: Date,
  windowEnd: Date,
): UptimePeriodSlot[] {
  const totalSpanMs = Math.max(1, windowEnd.getTime() - windowStart.getTime());
  const slotMs = totalSpanMs / UPTIME_SLOTS;

  const slotLogs: Array<
    Array<{ statusCode: number; latencyMs: number }>
  > = Array.from({ length: UPTIME_SLOTS }, () => []);

  for (const log of logs) {
    const offset = log.createdAt.getTime() - windowStart.getTime();
    if (offset < 0 || offset > totalSpanMs) continue;
    const slotIndex = Math.min(
      UPTIME_SLOTS - 1,
      Math.max(0, Math.floor(offset / slotMs)),
    );
    slotLogs[slotIndex].push(log);
  }

  return slotLogs.map((items, index) => {
    const slotEnd = new Date(windowStart.getTime() + (index + 1) * slotMs);
    const requests = items.length;
    const errors = items.filter((item) => item.statusCode >= 400).length;
    const hasOutage = items.some((item) => item.statusCode >= 500);
    const hasDegraded = items.some(
      (item) => item.statusCode >= 400 && item.statusCode < 500,
    );
    const avgLatencyMs =
      requests > 0
        ? Math.round(
            items.reduce((acc, item) => acc + item.latencyMs, 0) / requests,
          )
        : 0;

    let status: UptimeStatusKey = "operational";
    if (logs.length === 0) {
      status = "unknown";
    } else if (hasOutage) {
      status = "outage";
    } else if (hasDegraded) {
      status = "degraded";
    }

    return {
      id: `slot-${index + 1}`,
      index: index + 1,
      timestamp: slotEnd.toISOString(),
      status,
      requests,
      errors,
      avgLatencyMs,
    };
  });
}

function buildRevenueSeries(
  invoices: Array<{
    amountUsd: number;
    status: string;
    confirmedAt: Date | null;
    createdAt: Date;
  }>,
  todayStart: Date,
): RevenuePeriodPoint[] {
  // Group the last 12 days into 6 contiguous 2-day windows for Quix income-expense bars.
  const periods = 6;
  const bucketSpanDays = 2;
  const series: RevenuePeriodPoint[] = [];

  for (let i = periods - 1; i >= 0; i -= 1) {
    const bucketEnd = new Date(
      todayStart.getTime() - i * bucketSpanDays * DAY_MS + DAY_MS,
    );
    const bucketStart = new Date(
      bucketEnd.getTime() - bucketSpanDays * DAY_MS,
    );

    let confirmedUsd = 0;
    let pendingUsd = 0;

    for (const invoice of invoices) {
      const refDate = invoice.confirmedAt ?? invoice.createdAt;
      if (refDate >= bucketStart && refDate < bucketEnd) {
        if (invoice.status === "CONFIRMED") {
          confirmedUsd += invoice.amountUsd;
        } else if (invoice.status === "PENDING") {
          pendingUsd += invoice.amountUsd;
        }
      }
    }

    series.push({
      date: toUtcDateKey(bucketStart),
      confirmedUsd,
      pendingUsd,
    });
  }

  return series;
}

function buildAssetShares(
  invoices: Array<{ asset: string; amountUsd: number }>,
): PaymentAssetShare[] {
  const byAsset = new Map<string, { amountUsd: number; count: number }>();

  for (const invoice of invoices) {
    const prev = byAsset.get(invoice.asset) ?? { amountUsd: 0, count: 0 };
    prev.amountUsd += invoice.amountUsd;
    prev.count += 1;
    byAsset.set(invoice.asset, prev);
  }

  const totalUsd = Array.from(byAsset.values()).reduce(
    (sum, item) => sum + item.amountUsd,
    0,
  );

  return Array.from(byAsset.entries())
    .sort((a, b) => b[1].amountUsd - a[1].amountUsd)
    .map(([asset, stats]) => ({
      asset,
      amountUsd: stats.amountUsd,
      count: stats.count,
      sharePct:
        totalUsd > 0 ? Math.round((stats.amountUsd / totalUsd) * 100) : 0,
    }));
}

/** Return normalized admin system feature flags sorted cleanly by key. */
export async function getSystemFlags(): Promise<AdminFlagState[]> {
  const rows = await prisma.systemFlag.findMany({
    orderBy: { key: "asc" },
  });

  const byKey = new Map(rows.map((row) => [row.key, row]));
  const result: AdminFlagState[] = [];

  for (const requiredKey of REQUIRED_SYSTEM_FLAGS) {
    const existing = byKey.get(requiredKey);
    result.push({
      key: requiredKey,
      enabled: existing ? existing.enabled : true,
      updatedAt: existing
        ? existing.updatedAt.toISOString()
        : new Date().toISOString(),
    });
    byKey.delete(requiredKey);
  }

  for (const extra of byKey.values()) {
    result.push({
      key: extra.key,
      enabled: extra.enabled,
      updatedAt: extra.updatedAt.toISOString(),
    });
  }

  return result;
}

/** Aggregate live telemetry, billing, user quota, and system flags for the Admin Dashboard. */
export async function getAdminOverview(): Promise<AdminOverviewMetrics> {
  const now = new Date();
  const todayStart = startOfUtcDay(now);
  const windowStart = new Date(now.getTime() - WINDOW_DAYS * DAY_MS);

  const [usersRaw, logsRaw, invoicesRaw, activeApiKeys, flags] =
    await Promise.all([
      prisma.user.findMany({
        select: {
          ...SAFE_USER_SELECT,
          _count: {
            select: {
              apiKeys: true,
              cryptoInvoices: true,
            },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.usageLog.findMany({
        where: {
          createdAt: {
            gte: windowStart,
          },
        },
        select: {
          tokens: true,
          latencyMs: true,
          statusCode: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.cryptoInvoice.findMany({
        include: {
          user: {
            select: {
              email: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.apiKey.count({
        where: { isActive: true },
      }),
      getSystemFlags(),
    ]);

  const dailyVolume = buildDailyVolume(logsRaw, todayStart);
  const latencyBins = buildLatencyBins(logsRaw);
  const uptimeHistory = buildUptimeHistory(logsRaw, windowStart, now);
  const revenueSeries = buildRevenueSeries(invoicesRaw, todayStart);
  const assetShares = buildAssetShares(invoicesRaw);

  const totalTokens = usersRaw.reduce((sum, user) => sum + user.tokensUsed, 0);
  const activeUsers = usersRaw.filter((user) => user.tokensUsed > 0).length;
  const loggedTokens14d = logsRaw.reduce((sum, log) => sum + log.tokens, 0);
  const loggedRequests14d = logsRaw.length;
  const avgLatencyMs =
    loggedRequests14d > 0
      ? Math.round(
          logsRaw.reduce((sum, log) => sum + log.latencyMs, 0) /
            loggedRequests14d,
        )
      : 0;

  const mrrUsd = usersRaw.reduce(
    (sum, user) => sum + (PLAN_MONTHLY_PRICE_USD[user.plan] ?? 0),
    0,
  );

  const confirmedCryptoUsd = invoicesRaw
    .filter((invoice) => invoice.status === "CONFIRMED")
    .reduce((sum, invoice) => sum + invoice.amountUsd, 0);
  const pendingCryptoUsd = invoicesRaw
    .filter((invoice) => invoice.status === "PENDING")
    .reduce((sum, invoice) => sum + invoice.amountUsd, 0);

  const healthySlots = uptimeHistory.filter(
    (slot) => slot.status === "operational",
  ).length;
  const uptimePct =
    uptimeHistory.length > 0
      ? Number(((healthySlots / uptimeHistory.length) * 100).toFixed(1))
      : 100;

  const users: AdminUserSummary[] = usersRaw.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    plan: user.plan,
    tokenQuota: user.tokenQuota,
    tokensUsed: user.tokensUsed,
    apiKeysCount: user._count.apiKeys,
    invoicesCount: user._count.cryptoInvoices,
    createdAt: user.createdAt.toISOString(),
  }));

  const recentInvoices: AdminInvoiceSummary[] = invoicesRaw
    .slice(0, 10)
    .map((invoice) => ({
      id: invoice.id,
      invoiceCode: invoice.invoiceCode,
      userEmail: invoice.user.email,
      userName: invoice.user.name,
      plan: invoice.plan,
      amountUsd: invoice.amountUsd,
      asset: invoice.asset,
      network: invoice.network,
      status: invoice.status,
      confirmedAt: invoice.confirmedAt ? invoice.confirmedAt.toISOString() : null,
      createdAt: invoice.createdAt.toISOString(),
    }));

  return {
    summary: {
      totalUsers: users.length,
      activeUsers,
      totalTokens,
      loggedTokens14d,
      loggedRequests14d,
      avgLatencyMs,
      mrrUsd,
      confirmedCryptoUsd,
      pendingCryptoUsd,
      uptimePct,
      activeApiKeys,
    },
    dailyVolume,
    latencyBins,
    uptimeHistory,
    revenueSeries,
    assetShares,
    users,
    flags,
    recentInvoices,
  };
}
```

## File: src/lib/auth.ts
```typescript
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  attachSessionCookie,
  clearSessionCookie,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
  type SessionRole,
} from "@/lib/session";

export {
  attachSessionCookie,
  clearSessionCookie,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
  type SessionRole,
};

const BCRYPT_COST = 12;

export const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  plan: true,
  tokenQuota: true,
  tokensUsed: true,
  createdAt: true,
  updatedAt: true,
} as const;

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: string;
  plan: string;
  tokenQuota: number;
  tokensUsed: number;
  createdAt: Date;
  updatedAt: Date;
}

/** Hash a plaintext password using bcryptjs with cost factor 12. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

/** Compare a plaintext password against a stored bcrypt hash in constant time. */
export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

/** Read and verify the active session cookie and load non-sensitive user fields. */
export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const session = await verifySessionToken(token);
  if (!session) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.sub },
    select: SAFE_USER_SELECT,
  });
}

/** Issue a fresh JWT cookie for an authenticated SafeUser and return JSON response. */
export async function createSessionResponse(
  user: SafeUser,
  status = 200
): Promise<NextResponse> {
  const role: SessionRole = user.role === "ADMIN" ? "ADMIN" : "USER";
  const token = await signSessionToken({
    sub: user.id,
    email: user.email,
    role,
    name: user.name,
  });

  const response = NextResponse.json({ user }, { status });
  attachSessionCookie(response, token);
  return response;
}
```

## File: src/lib/beui-i18n.tsx
```typescript
"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
} from "react";

/**
 * A component's messages. Plain strings with `{name}` placeholders, so a
 * dictionary stays JSON-serializable and can be passed from a server layout.
 * There are no plural forms: write messages that read correctly for any count.
 */
export type Messages = Record<string, string>;

/** A language file: component namespace → any subset of that component's messages. */
export type LocaleMessages = Record<string, Partial<Messages>>;

type LocaleContextValue = {
  locale?: string;
  messages: LocaleMessages;
};

const NO_MESSAGES: LocaleMessages = {};

const LocaleContext = createContext<LocaleContextValue>({ messages: NO_MESSAGES });

/** Without a locale, digits stay plain so server and client render the same text. */
export function formatNumber(value: number, locale?: string) {
  return locale ? new Intl.NumberFormat(locale).format(value) : String(value);
}

export interface LocaleProviderProps {
  /** BCP 47 tag, e.g. `de`, `pt-BR`. Drives `Intl` number formatting. */
  locale: string;
  /**
   * Component namespace → translated strings. Missing keys fall back to English.
   * Pass a stable object (a module constant, imported JSON or a memoized value):
   * a new object each render gives every translated component a new `t`.
   */
  messages?: LocaleMessages;
  children: ReactNode;
}

export function LocaleProvider({ locale, messages = NO_MESSAGES, children }: LocaleProviderProps) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): { locale?: string } {
  return { locale: useContext(LocaleContext).locale };
}

/**
 * Resolves a component's strings: `labels` prop, then the provider's
 * messages for `namespace`, then the component's English `defaults`.
 * Numbers passed as values are formatted for the provider's locale.
 */
export function useMessages<T extends Messages>(
  namespace: string,
  defaults: T,
  labels?: Partial<T>,
) {
  const { locale, messages } = useContext(LocaleContext);
  const provided = messages[namespace];
  // Inline `labels={{ … }}` is a new object every render. Keying it by content
  // keeps `t` one identity until a label changes, so effects and memos that
  // depend on `t` don't re-run per render, and render-time reads never lag.
  const labelsKey = labels ? JSON.stringify(labels) : "";
  const stableLabels = useMemo(
    () => (labelsKey ? (JSON.parse(labelsKey) as Partial<T>) : undefined),
    [labelsKey],
  );

  return useCallback(
    (key: keyof T & string, values?: Record<string, string | number>) => {
      const template = stableLabels?.[key] ?? provided?.[key] ?? defaults[key];
      if (!values) return template;
      return template.replace(/\{(\w+)\}/g, (match, name: string) => {
        const value = values[name];
        if (value === undefined) return match;
        return typeof value === "number" ? formatNumber(value, locale) : value;
      });
    },
    [defaults, stableLabels, locale, provided],
  );
}
```

## File: src/lib/crypto-billing.ts
```typescript
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { SAFE_USER_SELECT } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type {
  BillablePlan,
  CryptoAsset,
  CryptoNetwork,
} from "@/lib/validators/dashboard";

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 14;
const DEV_FALLBACK_WEBHOOK_SECRET = "nexusai-dev-only-webhook-secret-change-me";
let hasWarnedMissingWebhookSecret = false;

export const CRYPTO_PLAN_CONFIG: Record<
  BillablePlan,
  { amountUsd: number; tokenQuota: number }
> = {
  PRO: { amountUsd: 49, tokenQuota: 5_000_000 },
  ENTERPRISE: { amountUsd: 199, tokenQuota: 50_000_000 },
};

const ASSET_CONFIG: Record<
  CryptoAsset,
  { network: CryptoNetwork; depositAddress: string }
> = {
  USDT: {
    network: "TRC-20",
    depositAddress: "TX9kP4vL8mQ2nR7wZ3cK9aB5eF1yH8uD4x",
  },
  USDC: {
    network: "ERC-20",
    depositAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
  },
};

export const SAFE_API_KEY_SELECT = {
  id: true,
  name: true,
  keyPrefix: true,
  scope: true,
  isActive: true,
  lastUsedAt: true,
  createdAt: true,
} as const;

export interface SafeApiKeyRecord {
  id: string;
  name: string;
  keyPrefix: string;
  scope: string;
  isActive: boolean;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface SerializedCryptoInvoice {
  id: string;
  invoiceCode: string;
  plan: string;
  amountUsd: number;
  asset: string;
  network: string;
  depositAddress: string;
  status: string;
  txHash: string | null;
  confirmedAt: string | null;
  createdAt: string;
}

export interface DashboardDailyPoint {
  date: string;
  tokens: number;
  requests: number;
  avgLatencyMs: number | null;
}

export interface DashboardEndpointShare {
  endpoint: string;
  tokens: number;
  requests: number;
  sharePct: number;
}

export interface UserDashboardOverview {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    plan: string;
    tokenQuota: number;
    tokensUsed: number;
    usagePct: number;
  };
  summary: {
    tokensUsed: number;
    tokenQuota: number;
    usagePct: number;
    loggedTokens14d: number;
    loggedRequests14d: number;
    avgLatencyMs: number;
    activeApiKeys: number;
    totalApiKeys: number;
  };
  dailySeries: DashboardDailyPoint[];
  sparklines: {
    tokens: number[];
    requests: number[];
    latency: (number | null)[];
  };
  endpointDistribution: DashboardEndpointShare[];
  recentInvoices: SerializedCryptoInvoice[];
}

/** Resolve HMAC secret from environment, failing closed in production. */
export function getCryptoWebhookSecret(): string {
  const configured = process.env.CRYPTO_WEBHOOK_SECRET?.trim();
  if (configured) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "CRYPTO_WEBHOOK_SECRET environment variable is required in production."
    );
  }

  if (!hasWarnedMissingWebhookSecret) {
    hasWarnedMissingWebhookSecret = true;
    console.warn(
      "[billing] CRYPTO_WEBHOOK_SECRET is not set; using development fallback secret."
    );
  }

  return DEV_FALLBACK_WEBHOOK_SECRET;
}

/** Compute hex-encoded HMAC-SHA256 signature for a raw JSON webhook body. */
export function signCryptoWebhookPayload(rawBody: string): string {
  return createHmac("sha256", getCryptoWebhookSecret())
    .update(rawBody)
    .digest("hex");
}

/** Constant-time verification of the `x-nexus-signature` HMAC-SHA256 hex header. */
export function verifyCryptoWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  if (!signatureHeader) return false;

  const trimmed = signatureHeader.trim();
  const normalized = trimmed.startsWith("sha256=")
    ? trimmed.slice("sha256=".length).trim()
    : trimmed;

  if (!/^[a-fA-F0-9]{64}$/.test(normalized)) {
    return false;
  }

  let expectedHex: string;
  try {
    expectedHex = signCryptoWebhookPayload(rawBody);
  } catch {
    return false;
  }

  const providedBuf = Buffer.from(normalized.toLowerCase(), "hex");
  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), "hex");

  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(providedBuf, expectedBuf);
}

/** Generate a unique human-readable invoice code (`NX-INV-YYYY-XXXXXX`). */
export function generateInvoiceCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `NX-INV-${year}-${suffix}`;
}

/** Generate a realistic 64-char hex transaction hash for local dev webhook simulation. */
export function generateSimulatedTxHash(): string {
  return `0x${randomBytes(32).toString("hex")}`;
}

/** Resolve network and deposit address for a supported stablecoin asset. */
export function getAssetDepositDetails(asset: CryptoAsset): {
  network: CryptoNetwork;
  depositAddress: string;
} {
  return ASSET_CONFIG[asset];
}

/** Serialize an ApiKey DB projection to JSON-safe ISO strings. */
export function serializeApiKey(row: {
  id: string;
  name: string;
  keyPrefix: string;
  scope: string;
  isActive: boolean;
  lastUsedAt: Date | null;
  createdAt: Date;
}): SafeApiKeyRecord {
  return {
    id: row.id,
    name: row.name,
    keyPrefix: row.keyPrefix,
    scope: row.scope,
    isActive: row.isActive,
    lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

/** Serialize a CryptoInvoice DB record to JSON-safe ISO strings. */
export function serializeCryptoInvoice(row: {
  id: string;
  invoiceCode: string;
  plan: string;
  amountUsd: number;
  asset: string;
  network: string;
  depositAddress: string;
  status: string;
  txHash: string | null;
  confirmedAt: Date | null;
  createdAt: Date;
}): SerializedCryptoInvoice {
  return {
    id: row.id,
    invoiceCode: row.invoiceCode,
    plan: row.plan,
    amountUsd: row.amountUsd,
    asset: row.asset,
    network: row.network,
    depositAddress: row.depositAddress,
    status: row.status,
    txHash: row.txHash,
    confirmedAt: row.confirmedAt ? row.confirmedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

function isBillablePlan(plan: string): plan is BillablePlan {
  return plan === "PRO" || plan === "ENTERPRISE";
}

export type SettleInvoiceResult =
  | {
      ok: true;
      idempotent: true;
      invoice: SerializedCryptoInvoice;
    }
  | {
      ok: true;
      idempotent: false;
      invoice: SerializedCryptoInvoice;
      user: {
        id: string;
        plan: string;
        tokenQuota: number;
      };
    }
  | {
      ok: false;
      status: number;
      error: string;
    };

/**
 * Idempotently confirm a crypto invoice and upgrade the owning user's plan and quota
 * inside a single atomic Prisma transaction.
 */
export async function settleCryptoInvoice(input: {
  invoiceCode: string;
  txHash: string;
  amountUsd?: number;
  asset?: CryptoAsset;
}): Promise<SettleInvoiceResult> {
  return prisma.$transaction(async (tx) => {
    const invoice = await tx.cryptoInvoice.findUnique({
      where: { invoiceCode: input.invoiceCode },
    });

    if (!invoice) {
      return { ok: false, status: 404, error: "Invoice not found" };
    }

    if (invoice.status === "CONFIRMED") {
      return {
        ok: true,
        idempotent: true,
        invoice: serializeCryptoInvoice(invoice),
      };
    }

    if (invoice.status === "EXPIRED") {
      return { ok: false, status: 409, error: "Invoice has expired" };
    }

    if (input.amountUsd !== undefined && input.amountUsd !== invoice.amountUsd) {
      return {
        ok: false,
        status: 400,
        error: "Webhook amount does not match invoice",
      };
    }

    if (input.asset !== undefined && input.asset !== invoice.asset) {
      return {
        ok: false,
        status: 400,
        error: "Webhook asset does not match invoice",
      };
    }

    if (!isBillablePlan(invoice.plan)) {
      return {
        ok: false,
        status: 400,
        error: "Unsupported invoice plan",
      };
    }

    const planSpec = CRYPTO_PLAN_CONFIG[invoice.plan];
    const now = new Date();

    const claimed = await tx.cryptoInvoice.updateMany({
      where: {
        id: invoice.id,
        status: "PENDING",
      },
      data: {
        status: "CONFIRMED",
        txHash: input.txHash,
        confirmedAt: now,
      },
    });

    if (claimed.count === 0) {
      const latest = await tx.cryptoInvoice.findUnique({
        where: { id: invoice.id },
      });
      if (latest?.status === "CONFIRMED") {
        return {
          ok: true,
          idempotent: true,
          invoice: serializeCryptoInvoice(latest),
        };
      }
      return {
        ok: false,
        status: 409,
        error: "Invoice cannot be settled in its current state",
      };
    }

    const updatedInvoice = await tx.cryptoInvoice.findUniqueOrThrow({
      where: { id: invoice.id },
    });

    const updatedUser = await tx.user.update({
      where: { id: invoice.userId },
      data: {
        plan: invoice.plan,
        tokenQuota: planSpec.tokenQuota,
      },
      select: {
        id: true,
        plan: true,
        tokenQuota: true,
      },
    });

    return {
      ok: true,
      idempotent: false,
      invoice: serializeCryptoInvoice(updatedInvoice),
      user: updatedUser,
    };
  });
}

function toUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
}

/** Aggregate strictly user-scoped telemetry, API keys count, and invoices for `/dashboard`. */
export async function getUserDashboardOverview(
  userId: string
): Promise<UserDashboardOverview | null> {
  const now = new Date();
  const todayStart = startOfUtcDay(now);
  const windowStart = new Date(todayStart.getTime() - (WINDOW_DAYS - 1) * DAY_MS);

  const [user, logsRaw, activeApiKeys, totalApiKeys, invoicesRaw] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: SAFE_USER_SELECT,
      }),
      prisma.usageLog.findMany({
        where: {
          userId,
          createdAt: { gte: windowStart },
        },
        select: {
          endpoint: true,
          tokens: true,
          latencyMs: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.apiKey.count({
        where: { userId, isActive: true },
      }),
      prisma.apiKey.count({
        where: { userId },
      }),
      prisma.cryptoInvoice.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
    ]);

  if (!user) {
    return null;
  }

  const dailyBuckets = new Map<
    string,
    { tokens: number; requests: number; latencySum: number }
  >();
  for (let offset = WINDOW_DAYS - 1; offset >= 0; offset -= 1) {
    const dayDate = new Date(todayStart.getTime() - offset * DAY_MS);
    dailyBuckets.set(toUtcDateKey(dayDate), {
      tokens: 0,
      requests: 0,
      latencySum: 0,
    });
  }

  const byEndpoint = new Map<string, { tokens: number; requests: number }>();
  let loggedTokens14d = 0;
  let latencySumTotal = 0;

  for (const log of logsRaw) {
    loggedTokens14d += log.tokens;
    latencySumTotal += log.latencyMs;

    const dayBucket = dailyBuckets.get(toUtcDateKey(log.createdAt));
    if (dayBucket) {
      dayBucket.tokens += log.tokens;
      dayBucket.requests += 1;
      dayBucket.latencySum += log.latencyMs;
    }

    const ep = byEndpoint.get(log.endpoint) ?? { tokens: 0, requests: 0 };
    ep.tokens += log.tokens;
    ep.requests += 1;
    byEndpoint.set(log.endpoint, ep);
  }

  const dailySeries: DashboardDailyPoint[] = Array.from(
    dailyBuckets.entries()
  ).map(([date, stats]) => ({
    date,
    tokens: stats.tokens,
    requests: stats.requests,
    avgLatencyMs:
      stats.requests > 0 ? Math.round(stats.latencySum / stats.requests) : null,
  }));

  const endpointDistribution: DashboardEndpointShare[] = Array.from(
    byEndpoint.entries()
  )
    .sort((a, b) => b[1].tokens - a[1].tokens)
    .map(([endpoint, stats]) => ({
      endpoint,
      tokens: stats.tokens,
      requests: stats.requests,
      sharePct:
        loggedTokens14d > 0
          ? Math.round((stats.tokens / loggedTokens14d) * 100)
          : 0,
    }));

  const loggedRequests14d = logsRaw.length;
  const avgLatencyMs =
    loggedRequests14d > 0 ? Math.round(latencySumTotal / loggedRequests14d) : 0;
  const usagePct =
    user.tokenQuota > 0
      ? Math.min(100, Math.round((user.tokensUsed / user.tokenQuota) * 100))
      : 0;

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      plan: user.plan,
      tokenQuota: user.tokenQuota,
      tokensUsed: user.tokensUsed,
      usagePct,
    },
    summary: {
      tokensUsed: user.tokensUsed,
      tokenQuota: user.tokenQuota,
      usagePct,
      loggedTokens14d,
      loggedRequests14d,
      avgLatencyMs,
      activeApiKeys,
      totalApiKeys,
    },
    dailySeries,
    sparklines: {
      tokens: dailySeries.map((point) => point.tokens),
      requests: dailySeries.map((point) => point.requests),
      latency: dailySeries.map((point) => point.avgLatencyMs),
    },
    endpointDistribution,
    recentInvoices: invoicesRaw.map(serializeCryptoInvoice),
  };
}
```

## File: src/lib/db.ts
```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/** Shared hot-reload-safe Prisma client singleton for server-side queries. */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

## File: src/lib/ease.ts
```typescript
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
/** Accelerating curve for things that fall (a dropped ball, a toppled block). Not for UI entrances. */
export const EASE_IN = [0.55, 0, 1, 0.45] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/** CSS string form of EASE_OUT for inline style transitions. */
export const EASE_OUT_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Press feedback on buttons and other tappable surfaces. */
export const SPRING_PRESS = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 0.6,
} as const;

/** Content swaps - label/icon slots trading places inside a control. */
export const SPRING_SWAP = {
  type: "spring",
  stiffness: 460,
  damping: 30,
  mass: 0.55,
} as const;

/** Overlay panel entrances - modals and sheets summoned by pointer. */
export const SPRING_PANEL = {
  type: "spring",
  stiffness: 420,
  damping: 40,
  mass: 0.5,
} as const;

/** Shared-layout glides - pills, indicators and panels morphing between positions. */
export const SPRING_LAYOUT = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.6,
} as const;

/** Cursor-follow physics for decorative mouse tracking (magnetic, tilt, dock). */
export const SPRING_MOUSE = {
  stiffness: 200,
  damping: 15,
  mass: 0.3,
} as const;

/** Dragged handles and fills (sliders) - critically damped `useSpring` config,
 * so the value follows the pointer butterily and never rebounds off an end. */
export const SPRING_GLIDE = {
  stiffness: 700,
  damping: 50,
  mass: 0.5,
} as const;

/** Shared-surface morphs: a trigger growing into its panel and back on one
 * weighted spring, so opening and closing travel the same path. */
export const SPRING_MORPH = {
  type: "spring",
  duration: 0.5,
  bounce: 0.22,
} as const;
```

## File: src/lib/layers.ts
```typescript
export interface Layer {
  /** Whether `target` belongs to this layer for outside presses and focus. */
  contains: (target: Node) => boolean;
  /** True for focus traps and modal scopes, which pull stray focus back. */
  traps?: boolean;
  /** False for a layer that ignores Escape, so the key reaches the one below. */
  escape?: boolean;
}

const stack: Layer[] = [];
// The innermost layer when each Escape began, read before any handler runs,
// so a layer that closes itself mid-event can't hand the key to the one below.
const escapeOwners = new WeakMap<Event, Layer | undefined>();
let listening = false;

function innermostEscapeLayer() {
  for (let index = stack.length - 1; index >= 0; index--) {
    if (stack[index].escape !== false) return stack[index];
  }
  return undefined;
}

function recordEscapeOwner(event: KeyboardEvent) {
  if (event.key === "Escape") escapeOwners.set(event, innermostEscapeLayer());
}

/** Registers an open layer. Call the returned function when it closes. */
export function openLayer(layer: Layer) {
  if (!listening) {
    document.addEventListener("keydown", recordEscapeOwner, true);
    listening = true;
  }
  stack.push(layer);
  return () => {
    const index = stack.indexOf(layer);
    if (index !== -1) stack.splice(index, 1);
  };
}

/** Whether this Escape is `layer`'s to answer: it was innermost when the key went down. */
export function ownsEscape(layer: Layer, event: KeyboardEvent) {
  if (event.defaultPrevented) return false;
  const owner = escapeOwners.has(event)
    ? escapeOwners.get(event)
    : innermostEscapeLayer();
  return owner === layer;
}

/** Whether `target` sits in a layer opened on top of `layer`. */
export function inLayerAbove(layer: Layer, target: Node) {
  const index = stack.indexOf(layer);
  return stack.slice(index + 1).some((above) => above.contains(target));
}

/** Whether a focus trap is open on top of `layer`; stray focus is that one's to pull back. */
export function trapAbove(layer: Layer) {
  const index = stack.indexOf(layer);
  return stack.slice(index + 1).some((above) => above.traps);
}

/**
 * Whether `target` belongs to any open layer other than `layer`. Pass
 * `traps: false` to count only dismissable overlays, not the traps under them.
 */
export function inOtherLayer(layer: Layer, target: Node, { traps = true } = {}) {
  return stack.some(
    (other) => other !== layer && (traps || !other.traps) && other.contains(target),
  );
}
```

## File: src/lib/merge-refs.ts
```typescript
import type { Ref } from "react";

/** Points a callback or object ref at `value`. */
export function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/** One callback ref that sets every ref it is given. */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) assignRef(ref, node);
  };
}
```

## File: src/lib/session.ts
```typescript
import { jwtVerify, SignJWT } from "jose";
import type { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "nexus_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type SessionRole = "USER" | "ADMIN";

export interface SessionPayload {
  sub: string;
  email: string;
  role: SessionRole;
  name: string;
}

const DEV_FALLBACK_SECRET = "nexusai-dev-only-jwt-secret-change-me";
let hasWarnedMissingSecret = false;

function getJwtSecretKey(): Uint8Array {
  const configuredSecret = process.env.JWT_SECRET?.trim();

  if (configuredSecret) {
    return new TextEncoder().encode(configuredSecret);
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable is required in production.");
  }

  if (!hasWarnedMissingSecret) {
    hasWarnedMissingSecret = true;
    console.warn(
      "[auth] JWT_SECRET is not set; using insecure development fallback secret."
    );
  }

  return new TextEncoder().encode(DEV_FALLBACK_SECRET);
}

function isSessionRole(value: unknown): value is SessionRole {
  return value === "USER" || value === "ADMIN";
}

/** Sign a stateless HS256 JWT valid for 7 days for an authenticated user. */
export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretKey());
}

/** Verify a session JWT and return sanitized claims, or null when invalid. */
export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      !payload.sub ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      !isSessionRole(payload.role)
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

/** Build strict cookie options for the session token cookie. */
export function getSessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/** Attach a signed JWT cookie onto a NextResponse. */
export function attachSessionCookie(
  response: NextResponse,
  token: string
): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
}

/** Expire and clear the session cookie on a NextResponse. */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", getSessionCookieOptions(0));
}
```

## File: src/lib/text-shimmer.ts
```typescript
import type { CSSProperties } from "react";

// The reduced-motion rule travels with the component. The site's globals.css calms CSS
// animation globally, but the registry bundles imports only, so an installed
// copy never receives that reset.
//
// `!important` because the sweep is an inline style, which outranks a plain rule
// in a media query. It selects a marker class carried by TEXT_SHIMMER_CLASS_NAME
// so it also reaches consumers that build their own span out of these exports.
export const TEXT_SHIMMER_KEYFRAMES =
  "@keyframes beui-text-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}" +
  "@media (prefers-reduced-motion: reduce){.beui-text-shimmer{animation:none !important}}";

export const TEXT_SHIMMER_CLASS_NAME =
  "beui-text-shimmer bg-[length:200%_100%] bg-clip-text text-transparent bg-[linear-gradient(110deg,var(--muted-foreground)_30%,var(--foreground)_50%,var(--muted-foreground)_70%)]";

/**
 * Only the moving highlight band, transparent elsewhere. Laid over text drawn
 * in pieces (a letter cascade), so one band sweeps the whole phrase instead
 * of every piece carrying, and flashing, its own gradient.
 */
export const TEXT_SHIMMER_HIGHLIGHT_CLASS_NAME =
  "beui-text-shimmer bg-[length:200%_100%] bg-clip-text text-transparent bg-[linear-gradient(110deg,transparent_30%,var(--foreground)_50%,transparent_70%)]";

export function textShimmerStyle(duration: number): CSSProperties {
  return {
    animation: `beui-text-shimmer ${duration}s linear infinite`,
  };
}
```

## File: src/lib/touch.ts
```typescript
export const TOUCH_GESTURE_CLASS = "select-none [-webkit-touch-callout:none]";

/**
 * The same opt-out for a gesture surface that wraps content the consumer owns:
 * a scroller, a context-menu trigger, a sheet header, a list row. Selection is
 * suppressed only where the platform runs its own press gestures - a coarse
 * pointer - so a mouse user can still select and copy that content. If the
 * gesture itself would paint a selection under the cursor, add `select-none`
 * for the duration of the gesture rather than reaching for
 * `TOUCH_GESTURE_CLASS`.
 *
 * `pointer: coarse` describes the *primary* pointer and nothing else, so a
 * hybrid machine reads it wrong in both directions: a tablet with a mouse
 * plugged in keeps touch as primary and loses mouse selection, and a laptop
 * with a touchscreen keeps the mouse as primary and leaves selection live
 * under a finger. No media query can answer per interaction - the query is
 * about the device, and the question is about the gesture in progress. The
 * default stays here because it is right on the machines that are one thing or
 * the other, and losing a selection is a nuisance; where the miss costs a
 * *gesture* instead, the surface pairs it with `holdSelection` on the press.
 */
export const TOUCH_GESTURE_CONTENT_CLASS =
  "[-webkit-touch-callout:none] pointer-coarse:select-none";

/**
 * Suppress selection on `element` for as long as a gesture is running on it,
 * whatever the primary pointer of the machine happens to be. Returns the
 * release. Inline, so it wins over the class above and is gone again the
 * moment the gesture ends.
 *
 * For the press gestures a native selection would otherwise steal - a
 * long-press that opens a menu. Elsewhere prefer the classes: a surface that
 * takes selection away for the whole session is a surface whose text nobody
 * can copy.
 */
export function holdSelection(element: HTMLElement) {
  element.style.setProperty("user-select", "none");
  element.style.setProperty("-webkit-user-select", "none");
  return () => {
    element.style.removeProperty("user-select");
    element.style.removeProperty("-webkit-user-select");
  };
}

/**
 * Pointer capture, best effort. WebKit throws `NotFoundError` when the pointer
 * is already gone by the time the handler runs - routine on iOS, where the
 * system can claim the touch first - and an uncaught throw takes the rest of
 * the handler, the gesture included, down with it. Touch pointers carry
 * implicit capture anyway, so losing it is never fatal.
 */
export function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Pointer is no longer active - implicit capture still applies on touch.
  }
}

/** Release a capture taken with `capturePointer`, ignoring a stale pointer. */
export function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId);
    }
  } catch {
    // Capture was already dropped by the browser.
  }
}

/**
 * Whether this event came from a pointer that is *hovering*: not a touch, and
 * not currently pressed. Which input the user is holding right now is not
 * something a device capability can answer - a touchscreen laptop hovers and
 * taps, and iPadOS reports a fine hovering pointer for a finger - so both
 * paths stay live and each handler branches on the event it was given.
 *
 * A pen resting on the glass is making contact, not hovering: `buttons` is the
 * tell, and it sends a pen tap down the same route a finger takes.
 *
 * This answers what an *enter* asks. A leave is the other half of a pair and
 * has to be read against the enter that started it - `useHoverGesture` in
 * `lib/hooks/use-hover-gesture` does that, and hover surfaces should use it
 * rather than asking this question twice.
 */
export const isHoveringPointer = (event: {
  pointerType: string;
  buttons: number;
}) => event.pointerType !== "touch" && event.buttons === 0;
```

## File: CLAUDE.md
```markdown
<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.claude/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.claude/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.claude/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.claude/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.claude/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.claude/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.claude/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
```

## File: components.json
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "zinc",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/vendor/beui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

## File: postcss.config.mjs
```javascript
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

## File: QWEN.md
```markdown
<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.qwen/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.qwen/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.qwen/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.qwen/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.qwen/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.qwen/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.qwen/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
```

## File: skills-lock.json
```json
{
  "skills": {
    "stageshow": {
      "commit": "299140fafd08df55a9c234e610c3f64af3f45531",
      "computedHash": "faaf72b41c206b98da5788093eb07fcdceb80dee90b5dc6dd921048196279474",
      "skillPath": "stageshow/SKILL.md",
      "source": "benjitaylor/skills",
      "sourceType": "github"
    }
  },
  "version": 2
}
```

## File: tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": [
    "next-env.d.ts",
    "next.config.ts",
    "src/**/*.ts",
    "src/**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts"
  ],
  "exclude": ["node_modules", "skills", "data", ".agents"]
}
```

## File: v.bat
```batch
@echo off
chcp 65001 >nul
echo ============================================
echo   Installing Full-Stack Dependencies...
echo ============================================

echo [1/4] Installing Next.js, React & Tailwind v4...
call npm install next react react-dom --legacy-peer-deps
if errorlevel 1 goto :error

echo [2/4] Installing Core, Auth, DB, Charts & Markdown...
call npm install lucide-react clsx tailwind-merge zod sonner @prisma/client bcryptjs jose react-hook-form @hookform/resolvers recharts react-markdown remark-gfm rehype-sanitize --legacy-peer-deps
if errorlevel 1 goto :error

echo [3/4] Installing TypeScript, Tailwind PostCSS & Prisma CLI...
call npm install -D typescript @types/node @types/react @types/react-dom @types/bcryptjs tailwindcss @tailwindcss/postcss postcss prisma --legacy-peer-deps
if errorlevel 1 goto :error

echo [4/4] Setting up package.json scripts...
call npm pkg set scripts.dev="next dev" scripts.build="next build" scripts.start="next start" scripts.typecheck="tsc --noEmit"

echo.
echo ============================================
echo   ALL DONE! Ready for Antigravity.
echo ============================================
pause
exit /b 0

:error
echo.
echo [ERROR] Installation failed. Check your internet/VPN and run again.
pause
exit /b 1
```

## File: prisma/seed.mjs
```javascript
import { createHash } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

if (!process.env.DATABASE_URL && typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(".env");
  } catch {
    // Allow callers to provide DATABASE_URL directly through the environment.
  }
}

const prisma = new PrismaClient();

const SEED_ACCOUNTS = [
  {
    email: "admin@nexusai.dev",
    name: "NexusAI Admin",
    password: "Admin1234!",
    role: "ADMIN",
    plan: "ENTERPRISE",
    tokenQuota: 50_000_000,
    tokensUsed: 12_450_000,
  },
  {
    email: "user@nexusai.dev",
    name: "NexusAI Member",
    password: "User1234!",
    role: "USER",
    plan: "PRO",
    tokenQuota: 5_000_000,
    tokensUsed: 1_840_000,
  },
  {
    email: "sara@nexusai.dev",
    name: "Sara Rahimi",
    password: "TeamUser1234!",
    role: "USER",
    plan: "PRO",
    tokenQuota: 5_000_000,
    tokensUsed: 2_310_000,
  },
  {
    email: "daniel@nexusai.dev",
    name: "Daniel Park",
    password: "TeamUser1234!",
    role: "USER",
    plan: "STARTER",
    tokenQuota: 100_000,
    tokensUsed: 68_400,
  },
];

const ENDPOINTS = ["/v1/audit", "/v1/pipeline", "/v1/embed"];
const REGIONS = ["EU-Central", "US-East", "ME-Edge", "AP-South"];
const SLOT_HOURS = [1, 5, 9, 13, 17, 21];
const LATENCY_SAMPLES = [
  52, 68, 78, 86, 92, 96, 104, 108, 112, 116, 122, 128, 134, 146, 162, 188,
  224, 276,
];

function sha256Hex(value) {
  return createHash("sha256").update(value).digest("hex");
}

function daysAgo(days, extraHours = 0) {
  return new Date(Date.now() - (days * 24 + extraHours) * 60 * 60 * 1000);
}

async function main() {
  const userByEmail = new Map();

  for (const account of SEED_ACCOUNTS) {
    const passwordHash = await bcrypt.hash(account.password, 12);

    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        passwordHash,
        role: account.role,
        plan: account.plan,
        tokenQuota: account.tokenQuota,
        tokensUsed: account.tokensUsed,
      },
      create: {
        email: account.email,
        name: account.name,
        passwordHash,
        role: account.role,
        plan: account.plan,
        tokenQuota: account.tokenQuota,
        tokensUsed: account.tokensUsed,
      },
    });

    userByEmail.set(account.email, user);
  }

  const member = userByEmail.get("user@nexusai.dev");
  const sara = userByEmail.get("sara@nexusai.dev");
  const daniel = userByEmail.get("daniel@nexusai.dev");
  const admin = userByEmail.get("admin@nexusai.dev");

  if (!member || !sara || !daniel || !admin) {
    throw new Error("Expected seeded accounts were not created.");
  }

  // Deterministic 14-day telemetry across 6 slots/day (84 rows total).
  const usageRows = [];
  const ownerCycle = [member, sara, member, admin, member, daniel];

  for (let day = 13; day >= 0; day -= 1) {
    for (let slot = 0; slot < SLOT_HOURS.length; slot += 1) {
      const idx = (13 - day) * SLOT_HOURS.length + slot;
      const owner = ownerCycle[(day + slot) % ownerCycle.length];
      const endpoint = ENDPOINTS[(idx + (slot % 2)) % ENDPOINTS.length];
      const region = REGIONS[(idx + day) % REGIONS.length];

      // Bias toward core cluster latencies (85-145ms) with realistic tail outliers.
      const latIdx =
        (idx * 5 + slot * 3) % 10 === 0
          ? 14 + (idx % 4)
          : (idx * 3 + slot) % 12;
      const latencyMs = LATENCY_SAMPLES[latIdx] + ((day * 7 + slot * 3) % 9);

      const baseTokens =
        endpoint === "/v1/pipeline"
          ? 24_000
          : endpoint === "/v1/audit"
            ? 14_500
            : 8_200;
      const dailyCurveFactor = 0.78 + ((13 - day) % 5) * 0.12 + (slot % 3) * 0.08;
      const tokens = Math.round(baseTokens * dailyCurveFactor);

      let statusCode = 200;
      if (day === 9 && slot === 2) statusCode = 429;
      if (day === 4 && slot === 4) statusCode = 503;
      if (day === 1 && slot === 1) statusCode = 429;

      usageRows.push({
        id: `seed-usage-d${String(day).padStart(2, "0")}-s${slot}`,
        userId: owner.id,
        endpoint,
        region,
        tokens,
        latencyMs,
        statusCode,
        createdAt: daysAgo(day, SLOT_HOURS[slot]),
      });
    }
  }

  await prisma.$transaction([
    prisma.usageLog.deleteMany({
      where: { id: { startsWith: "seed-usage-" } },
    }),
    prisma.usageLog.createMany({
      data: usageRows,
    }),
  ]);

  // Seed 2 hashed API keys for user@nexusai.dev (never store plaintext tokens).
  const apiKeys = [
    {
      name: "Production Gateway",
      keyPrefix: "nx_live_8f3a",
      keyHash: sha256Hex("nexus-seed-key-prod-gateway-v1"),
      scope: "INFERENCE",
      isActive: true,
      lastUsedAt: daysAgo(0, 2),
    },
    {
      name: "CI Audit Runner",
      keyPrefix: "nx_live_3c91",
      keyHash: sha256Hex("nexus-seed-key-ci-audit-v1"),
      scope: "AUDIT",
      isActive: true,
      lastUsedAt: daysAgo(1, 4),
    },
  ];

  for (const key of apiKeys) {
    await prisma.apiKey.upsert({
      where: { keyHash: key.keyHash },
      update: {
        userId: member.id,
        name: key.name,
        keyPrefix: key.keyPrefix,
        scope: key.scope,
        isActive: key.isActive,
        lastUsedAt: key.lastUsedAt,
      },
      create: {
        userId: member.id,
        name: key.name,
        keyPrefix: key.keyPrefix,
        keyHash: key.keyHash,
        scope: key.scope,
        isActive: key.isActive,
        lastUsedAt: key.lastUsedAt,
      },
    });
  }

  // Seed 4 crypto invoices spanning USDT/USDC and CONFIRMED/PENDING states.
  const invoices = [
    {
      invoiceCode: "NX-INV-2026-1001",
      userId: member.id,
      plan: "PRO",
      amountUsd: 49,
      asset: "USDT",
      network: "TRC-20",
      depositAddress: "TX9kP4vL8mQ2nR7wZ3cK9aB5eF1yH8uD4x",
      status: "CONFIRMED",
      txHash:
        "0x8a4f2c91e7b03d5a6f1e4c8b2d907a135e6f8c0b4d2a19e7c3f5b8d0a2e4c619",
      confirmedAt: daysAgo(11, 3),
      createdAt: daysAgo(11, 4),
    },
    {
      invoiceCode: "NX-INV-2026-1002",
      userId: sara.id,
      plan: "PRO",
      amountUsd: 49,
      asset: "USDC",
      network: "ERC-20",
      depositAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
      status: "CONFIRMED",
      txHash:
        "0x3c7d91e2a5b8406f1d3e9c7a5b284f60e1d9c3a7b5f8204e6d1c9a3b7e5f2084",
      confirmedAt: daysAgo(6, 5),
      createdAt: daysAgo(6, 6),
    },
    {
      invoiceCode: "NX-INV-2026-1003",
      userId: admin.id,
      plan: "ENTERPRISE",
      amountUsd: 199,
      asset: "USDT",
      network: "TRC-20",
      depositAddress: "TY4mV9qN2rP6sT8xB1dL7fH3jK5nW9cA2z",
      status: "CONFIRMED",
      txHash:
        "0xf19e4b72c8a05d3e6b1f9c4a2d708e53b6a1c9d4e2f7083a5c1b9e6d4f207a85",
      confirmedAt: daysAgo(3, 2),
      createdAt: daysAgo(3, 3),
    },
    {
      invoiceCode: "NX-INV-2026-1004",
      userId: member.id,
      plan: "ENTERPRISE",
      amountUsd: 199,
      asset: "USDC",
      network: "ERC-20",
      depositAddress: "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
      status: "PENDING",
      txHash: null,
      confirmedAt: null,
      createdAt: daysAgo(0, 1),
    },
  ];

  for (const invoice of invoices) {
    await prisma.cryptoInvoice.upsert({
      where: { invoiceCode: invoice.invoiceCode },
      update: {
        userId: invoice.userId,
        plan: invoice.plan,
        amountUsd: invoice.amountUsd,
        asset: invoice.asset,
        network: invoice.network,
        depositAddress: invoice.depositAddress,
        status: invoice.status,
        txHash: invoice.txHash,
        confirmedAt: invoice.confirmedAt,
      },
      create: invoice,
    });
  }

  // Seed 2 SystemFlag toggles.
  const systemFlags = [
    { key: "crypto_webhooks_enabled", enabled: true },
    { key: "edge_autoscaling", enabled: true },
  ];

  for (const flag of systemFlags) {
    await prisma.systemFlag.upsert({
      where: { key: flag.key },
      update: { enabled: flag.enabled },
      create: flag,
    });
  }

  console.log(
    `Seeded ${SEED_ACCOUNTS.length} accounts, ${usageRows.length} usage logs, ${apiKeys.length} API keys, ${invoices.length} crypto invoices, and ${systemFlags.length} system flags.`,
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

## File: src/components/admin/admin-charts.tsx
```typescript
"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { StatusBar } from "@/components/charts/status-bar";
import { VolumeProfile } from "@/components/charts/volume-profile";
import { QuixChart } from "@/components/vendor/quix-charts";
import type { AdminOverviewMetrics } from "@/lib/admin-metrics";
import { LocaleProvider } from "@/lib/beui-i18n";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ASSET_COLORS: Record<string, string> = {
  USDT: "#10B981",
  USDC: "#3B82F6",
};
const FALLBACK_ASSET_PALETTE = ["#10B981", "#3B82F6", "#F59E0B", "#8B5CF6"];

function renderBidi(text: string) {
  return splitBidiRuns(text).map((part, idx) =>
    part.isLtr ? (
      <bdi key={idx} dir="ltr" className="inline-block">
        {part.value}
      </bdi>
    ) : (
      part.value
    )
  );
}

interface AdminChartsProps {
  locale: Locale;
  copy: Dictionary["admin"]["charts"];
  overview: AdminOverviewMetrics;
}

type ThroughputMetric = "tokens" | "requests";

function formatUtcShortDate(locale: Locale, isoDateOrTimestamp: string): string {
  const date = new Date(isoDateOrTimestamp);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatUtcSlotTimestamp(locale: Locale, timestamp: string): string {
  const date = new Date(timestamp);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
}

export function AdminCharts({ locale, copy, overview }: AdminChartsProps) {
  const [throughputMetric, setThroughputMetric] =
    useState<ThroughputMetric>("tokens");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const metricLabelId = useId();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(intlLocale),
    [intlLocale]
  );
  const compactFormatter = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    [intlLocale]
  );

  const statusData = useMemo(
    () =>
      overview.uptimeHistory.map((slot) => {
        const slotTime = formatUtcSlotTimestamp(locale, slot.timestamp);
        const reqPart = `${numberFormatter.format(slot.requests)} ${copy.reqUnit}`;
        const errPart = `${numberFormatter.format(slot.errors)} ${copy.errUnit}`;
        const latencyPart =
          slot.avgLatencyMs > 0
            ? ` · ${numberFormatter.format(slot.avgLatencyMs)} ${copy.msUnit}`
            : "";

        return {
          id: slot.id,
          label: slotTime,
          status: slot.status,
          description: `${reqPart} · ${errPart}${latencyPart}`,
        };
      }),
    [overview.uptimeHistory, locale, numberFormatter, copy.reqUnit, copy.errUnit, copy.msUnit]
  );

  const barCategories = useMemo(
    () =>
      overview.dailyVolume.map((point) =>
        formatUtcShortDate(locale, `${point.date}T00:00:00Z`)
      ),
    [overview.dailyVolume, locale]
  );

  const barSeries = useMemo(
    () =>
      throughputMetric === "tokens"
        ? [
            {
              id: "tokens",
              name: copy.tokensSeriesName,
              color: "#38BDF8",
              values: overview.dailyVolume.map((point) => point.tokens),
            },
          ]
        : [
            {
              id: "requests",
              name: copy.requestsSeriesName,
              color: "#8B5CF6",
              values: overview.dailyVolume.map((point) => point.requests),
            },
          ],
    [
      throughputMetric,
      overview.dailyVolume,
      copy.tokensSeriesName,
      copy.requestsSeriesName,
    ]
  );

  const revenueChartData = useMemo(
    () => ({
      title: copy.quixRevenueTitle,
      total: `$${numberFormatter.format(overview.summary.confirmedCryptoUsd)}`,
      totalLabel: copy.quixRevenueTotalLabel,
      prefix: "$",
      labels: overview.revenueSeries.map((point) =>
        formatUtcShortDate(locale, `${point.date}T00:00:00Z`)
      ),
      series: [
        {
          label: copy.confirmedLabel,
          color: "#10B981",
          values: overview.revenueSeries.map((point) => point.confirmedUsd),
        },
        {
          label: copy.pendingLabel,
          color: "#F59E0B",
          values: overview.revenueSeries.map((point) => point.pendingUsd),
        },
      ],
    }),
    [
      copy.quixRevenueTitle,
      copy.quixRevenueTotalLabel,
      copy.confirmedLabel,
      copy.pendingLabel,
      locale,
      numberFormatter,
      overview.summary.confirmedCryptoUsd,
      overview.revenueSeries,
    ]
  );

  const assetPieData = useMemo(() => {
    if (overview.assetShares.length === 0) return null;
    const totalCryptoUsd =
      overview.summary.confirmedCryptoUsd + overview.summary.pendingCryptoUsd;
    const slices = overview.assetShares.map((item, idx) => ({
      label: item.asset,
      value: item.amountUsd,
      color:
        ASSET_COLORS[item.asset.toUpperCase()] ??
        FALLBACK_ASSET_PALETTE[idx % FALLBACK_ASSET_PALETTE.length],
    }));

    return {
      title: copy.quixAssetTitle,
      subtitle: copy.quixAssetSubtitle,
      total: `$${numberFormatter.format(totalCryptoUsd)}`,
      totalLabel: copy.quixAssetTotalLabel,
      prefix: "$",
      slices,
    };
  }, [
    copy.quixAssetTitle,
    copy.quixAssetSubtitle,
    copy.quixAssetTotalLabel,
    numberFormatter,
    overview.assetShares,
    overview.summary.confirmedCryptoUsd,
    overview.summary.pendingCryptoUsd,
  ]);

  const localeMessages = useMemo(
    () => ({
      statusBar: copy.statusLabels,
      barChart: {
        label: copy.barLabels.label,
        inspect: copy.barLabels.inspect,
      },
      xyChart: {
        noData: copy.barLabels.noData,
        missing: copy.barLabels.missing,
        dataCaption: copy.barLabels.dataCaption,
        category: copy.barLabels.category,
        total: copy.barLabels.total,
        series: copy.barLabels.series,
        seriesValue: copy.barLabels.seriesValue,
        totalValue: copy.barLabels.totalValue,
      },
      volumeProfile: copy.volumeLabels,
    }),
    [copy.statusLabels, copy.barLabels, copy.volumeLabels]
  );

  return (
    <LocaleProvider locale={intlLocale} messages={localeMessages}>
      <section aria-label={copy.throughputTitle} className="space-y-6">
        <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
          <div className="mb-4 flex flex-col gap-1 text-start">
            <h2 className="text-base font-semibold tracking-tight text-zinc-100">
              {copy.uptimeTitle}
            </h2>
            <p className="text-sm text-zinc-400">{copy.uptimeSubtitle}</p>
          </div>
          <div className="min-w-0 w-full">
            <StatusBar
              data={statusData}
              label={copy.uptimeTitle}
              labels={copy.statusLabels}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-7">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 text-start">
                <h2
                  id={metricLabelId}
                  className="text-base font-semibold tracking-tight text-zinc-100"
                >
                  {copy.throughputTitle}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {copy.throughputSubtitle}
                </p>
              </div>
              <div
                role="group"
                aria-labelledby={metricLabelId}
                className="inline-flex shrink-0 rounded-lg border border-white/10 bg-[#09090b] p-1"
              >
                <button
                  type="button"
                  onClick={() => setThroughputMetric("tokens")}
                  aria-pressed={throughputMetric === "tokens"}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors",
                    throughputMetric === "tokens"
                      ? "bg-zinc-100 text-zinc-950"
                      : "text-zinc-300 hover:text-zinc-100"
                  )}
                >
                  {copy.metricTokens}
                </button>
                <button
                  type="button"
                  onClick={() => setThroughputMetric("requests")}
                  aria-pressed={throughputMetric === "requests"}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors",
                    throughputMetric === "requests"
                      ? "bg-zinc-100 text-zinc-950"
                      : "text-zinc-300 hover:text-zinc-100"
                  )}
                >
                  {copy.metricRequests}
                </button>
              </div>
            </div>

            <div className="min-w-0 w-full">
              <BarChart
                series={barSeries}
                categories={barCategories}
                label={copy.throughputTitle}
                labels={copy.barLabels}
                formatValue={(value) => numberFormatter.format(value)}
                formatTick={(value) => compactFormatter.format(value)}
              />
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 xl:col-span-5">
            <div className="mb-5 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.latencyTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {renderBidi(copy.latencySubtitle)}
              </p>
            </div>

            <div className="min-w-0 w-full">
              <VolumeProfile
                data={overview.latencyBins}
                label={copy.latencyTitle}
                unit={copy.volumeLabels.unit}
                color="#3B82F6"
                tailColor="#334155"
                pocColor="#F59E0B"
                formatPrice={(ms) => `${numberFormatter.format(ms)} ${copy.msUnit}`}
                formatVolume={(count) => numberFormatter.format(count)}
                labels={copy.volumeLabels}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
            <div className="mb-4 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.revenueCardTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {copy.revenueCardSubtitle}
              </p>
            </div>
            <div className="flex min-w-0 justify-center overflow-hidden rounded-xl border border-white/10 bg-[#09090b] p-3">
              <QuixChart
                type="income-expense"
                size={420}
                paused={prefersReducedMotion}
                data={revenueChartData}
                className="w-full max-w-[420px]"
              />
            </div>
            <div className="sr-only">
              <table>
                <caption>{copy.revenueTableCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{copy.periodCol}</th>
                    <th scope="col">{copy.confirmedLabel}</th>
                    <th scope="col">{copy.pendingLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.revenueSeries.map((point) => (
                    <tr key={point.date}>
                      <th scope="row">
                        {formatUtcShortDate(locale, `${point.date}T00:00:00Z`)}
                      </th>
                      <td>${numberFormatter.format(point.confirmedUsd)}</td>
                      <td>${numberFormatter.format(point.pendingUsd)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
            <div className="mb-4 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.assetsCardTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {copy.assetsCardSubtitle}
              </p>
            </div>
            {assetPieData ? (
              <>
                <div className="flex min-w-0 justify-center overflow-hidden rounded-xl border border-white/10 bg-[#09090b] p-3">
                  <QuixChart
                    type="market-pie"
                    size={420}
                    paused={prefersReducedMotion}
                    data={assetPieData}
                    className="w-full max-w-[420px]"
                  />
                </div>
                <div className="sr-only">
                  <table>
                    <caption>{copy.assetsTableCaption}</caption>
                    <thead>
                      <tr>
                        <th scope="col">{copy.assetCol}</th>
                        <th scope="col">{copy.amountCol}</th>
                        <th scope="col">{copy.shareCol}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.assetShares.map((item) => (
                        <tr key={item.asset}>
                          <th scope="row">{item.asset}</th>
                          <td>${numberFormatter.format(item.amountUsd)}</td>
                          <td>
                            {numberFormatter.format(item.sharePct)}
                            {locale === "fa" ? "٪" : "%"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="rounded-xl border border-white/10 bg-[#09090b] px-4 py-12 text-center text-sm text-zinc-400">
                {copy.emptyAssets}
              </p>
            )}
          </div>
        </div>
      </section>
    </LocaleProvider>
  );
}
```

## File: src/components/admin/admin-shell.tsx
```typescript
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AdminCharts } from "@/components/admin/admin-charts";
import { SystemControls } from "@/components/admin/system-controls";
import { UsersTable } from "@/components/admin/users-table";
import type { AdminOverviewMetrics } from "@/lib/admin-metrics";
import {
  splitBidiRuns,
  type Dictionary,
  type Direction,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

function renderBidi(text: string) {
  return splitBidiRuns(text).map((part, idx) =>
    part.isLtr ? (
      <bdi key={idx} dir="ltr" className="inline-block">
        {part.value}
      </bdi>
    ) : (
      part.value
    )
  );
}

interface AdminShellProps {
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
  currentUserId: string;
  currentUserName: string;
  overview: AdminOverviewMetrics;
}

export function AdminShell({
  locale,
  dir,
  dict,
  currentUserId,
  currentUserName,
  overview,
}: AdminShellProps) {
  const adminCopy = dict.admin;
  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = new Intl.NumberFormat(intlLocale);
  const compactFormatter = new Intl.NumberFormat(intlLocale, {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  return (
    <main
      dir={dir}
      className="min-h-[calc(100dvh-4rem)] bg-canvas text-foreground"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-2 text-start">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-400">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                {adminCopy.adminBadge}
              </span>
              <bdi dir="auto" className="text-zinc-300">
                {currentUserName}
              </bdi>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              {adminCopy.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
              {adminCopy.subtitle}
            </p>
          </div>

          <nav
            aria-label={adminCopy.navAriaLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href={`/${locale}/admin`}
              aria-current="page"
              className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-white/15 bg-zinc-100 px-4 text-sm font-medium text-zinc-950"
            >
              {adminCopy.navOverview}
            </Link>
            <Link
              href={`/${locale}/dashboard`}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-white/10 bg-[#121215] px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-zinc-50"
            >
              {adminCopy.navWorkspace}
            </Link>
          </nav>
        </header>

        <section
          aria-label={adminCopy.kpis.mrrTitle}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <article className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
            <h2 className="text-xs font-medium text-zinc-400">
              {adminCopy.kpis.mrrTitle}
            </h2>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">
              <bdi dir="ltr" className="inline-block tabular-nums">
                ${numberFormatter.format(overview.summary.mrrUsd)}
              </bdi>
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-zinc-400">
              <span className="whitespace-nowrap">
                {adminCopy.kpis.mrrSub}{" "}
                <bdi
                  dir="ltr"
                  className="inline-block font-medium text-emerald-300 tabular-nums"
                >
                  ${numberFormatter.format(overview.summary.confirmedCryptoUsd)}
                </bdi>
              </span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">
                {adminCopy.kpis.pendingCrypto}{" "}
                <bdi dir="ltr" className="inline-block text-amber-300 tabular-nums">
                  ${numberFormatter.format(overview.summary.pendingCryptoUsd)}
                </bdi>
              </span>
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
            <h2 className="text-xs font-medium text-zinc-400">
              {adminCopy.kpis.volumeTitle}
            </h2>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
              {compactFormatter.format(overview.summary.loggedTokens14d)}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              <span className="font-medium text-zinc-200 tabular-nums">
                {numberFormatter.format(overview.summary.loggedRequests14d)}
              </span>{" "}
              {adminCopy.kpis.requestsUnit}
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
            <h2 className="text-xs font-medium text-zinc-400">
              {adminCopy.kpis.slaTitle}
            </h2>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
              {numberFormatter.format(overview.summary.uptimePct)}
              {locale === "fa" ? "٪" : "%"}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              {adminCopy.kpis.avgLatencyLabel}{" "}
              <span className="font-medium text-zinc-200 tabular-nums">
                {numberFormatter.format(overview.summary.avgLatencyMs)}{" "}
                {adminCopy.kpis.msUnit}
              </span>
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 text-start">
            <h2 className="text-xs font-medium text-zinc-400">
              {renderBidi(adminCopy.kpis.workspacesTitle)}
            </h2>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
              {numberFormatter.format(overview.summary.totalUsers)}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              {renderBidi(adminCopy.kpis.activeKeysLabel)}{" "}
              <span className="font-medium text-zinc-200 tabular-nums">
                {numberFormatter.format(overview.summary.activeApiKeys)}
              </span>
            </p>
          </article>
        </section>

        <AdminCharts
          locale={locale}
          copy={adminCopy.charts}
          overview={overview}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <SystemControls
              locale={locale}
              copy={adminCopy.controls}
              flags={overview.flags}
            />
          </div>

          <section
            aria-label={adminCopy.invoices.title}
            className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6 lg:col-span-6"
          >
            <div className="mb-4 text-start">
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                {adminCopy.invoices.title}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {renderBidi(adminCopy.invoices.subtitle)}
              </p>
            </div>

            {overview.recentInvoices.length === 0 ? (
              <p className="text-sm text-zinc-400">
                {adminCopy.invoices.empty}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {overview.recentInvoices.map((invoice) => {
                  const statusLabel =
                    invoice.status === "CONFIRMED"
                      ? adminCopy.invoices.confirmed
                      : invoice.status === "PENDING"
                        ? adminCopy.invoices.pending
                        : adminCopy.invoices.expired;

                  return (
                    <li
                      key={invoice.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5 text-start">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="inline-block font-mono font-medium text-zinc-100 tabular-nums"
                          >
                            {invoice.invoiceCode}
                          </span>
                          <span
                            dir="ltr"
                            className="inline-block rounded border border-white/10 bg-[#121215] px-1.5 py-0.5 font-mono text-[11px] text-zinc-300"
                          >
                            {invoice.asset} · {invoice.network}
                          </span>
                        </div>
                        <p
                          dir="ltr"
                          className="inline-block font-mono text-zinc-400 tabular-nums"
                        >
                          {invoice.userEmail}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <span
                          dir="ltr"
                          className="inline-block font-mono font-semibold text-zinc-100 tabular-nums"
                        >
                          ${numberFormatter.format(invoice.amountUsd)}
                        </span>
                        <span
                          className={cn(
                            "rounded-md border px-2 py-0.5 font-medium",
                            invoice.status === "CONFIRMED"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              : invoice.status === "PENDING"
                                ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                : "border-white/10 bg-zinc-900 text-zinc-400"
                          )}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="min-w-0 lg:col-span-12">
            <UsersTable
              locale={locale}
              currentUserId={currentUserId}
              copy={adminCopy.usersTable}
              users={overview.users}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
```

## File: src/components/admin/system-controls.tsx
```typescript
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { QuixToggle } from "@/components/vendor/quix";
import type { AdminFlagState } from "@/lib/admin-metrics";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function renderBidi(text: string) {
  return splitBidiRuns(text).map((part, idx) =>
    part.isLtr ? (
      <bdi key={idx} dir="ltr" className="inline-block">
        {part.value}
      </bdi>
    ) : (
      part.value
    )
  );
}

interface SystemControlsProps {
  locale: Locale;
  copy: Dictionary["admin"]["controls"];
  flags: AdminFlagState[];
}

function formatUtcTimestamp(locale: Locale, iso: string): string {
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(iso));
}

export function SystemControls({ locale, copy, flags }: SystemControlsProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminFlagState[]>(flags);
  const [pendingKeys, setPendingKeys] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    setItems(flags);
  }, [flags]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  const handleToggle = async (flagKey: string, nextEnabled: boolean) => {
    if (pendingKeys[flagKey]) return;

    const snapshot = items;
    setPendingKeys((prev) => ({ ...prev, [flagKey]: true }));
    setItems((prev) =>
      prev.map((item) =>
        item.key === flagKey
          ? { ...item, enabled: nextEnabled, updatedAt: new Date().toISOString() }
          : item
      )
    );

    try {
      const response = await fetch("/api/admin/flags", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: flagKey, enabled: nextEnabled }),
      });

      if (!response.ok) {
        setItems(snapshot);
        toast.error(copy.flagError);
        return;
      }

      const payload = (await response.json()) as { flags?: AdminFlagState[] };
      if (Array.isArray(payload.flags)) {
        setItems(payload.flags);
      }
      toast.success(copy.flagUpdated);
      router.refresh();
    } catch {
      setItems(snapshot);
      toast.error(copy.flagError);
    } finally {
      setPendingKeys((prev) => ({ ...prev, [flagKey]: false }));
    }
  };

  const resolveMeta = (key: string) => {
    if (key === "crypto_webhooks_enabled") {
      return copy.flagsMeta.crypto_webhooks_enabled;
    }
    if (key === "edge_autoscaling") {
      return copy.flagsMeta.edge_autoscaling;
    }
    return {
      title: key,
      description: "",
    };
  };

  return (
    <section
      aria-label={copy.title}
      className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6"
    >
      <div className="mb-4 text-start">
        <h2 className="text-base font-semibold tracking-tight text-zinc-100">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-zinc-400">{copy.subtitle}</p>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-zinc-400">{copy.empty}</p>
      ) : (
        <div className="space-y-3">
          {items.map((flag) => {
            const meta = resolveMeta(flag.key);
            const isSaving = Boolean(pendingKeys[flag.key]);

            return (
              <div
                key={flag.key}
                aria-busy={isSaving}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#09090b] p-4"
              >
                <div className="min-w-0 space-y-1 text-start">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium text-zinc-100">
                      {renderBidi(meta.title)}
                    </h3>
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-xs font-medium",
                        flag.enabled
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-white/10 bg-zinc-900 text-zinc-400"
                      )}
                    >
                      {flag.enabled ? copy.activeState : copy.pausedState}
                    </span>
                  </div>
                  {meta.description ? (
                    <p className="text-xs leading-relaxed text-zinc-400">
                      {renderBidi(meta.description)}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <bdi dir="ltr" className="inline-block font-mono tabular-nums">
                      {flag.key}
                    </bdi>
                    <span aria-hidden="true">·</span>
                    <span>
                      {copy.updatedPrefix}{" "}
                      <bdi dir="auto" className="inline-block tabular-nums">
                        {formatUtcTimestamp(locale, flag.updatedAt)}
                      </bdi>
                    </span>
                  </div>
                </div>

                <div
                  className={cn(
                    "inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#121215] px-2",
                    isSaving && "pointer-events-none opacity-65"
                  )}
                >
                  <QuixToggle
                    type="carbon"
                    size={62}
                    color="#10b981"
                    labels={[copy.offLabel, copy.onLabel]}
                    checked={flag.enabled}
                    paused={prefersReducedMotion}
                    disabled={isSaving}
                    ariaLabel={meta.title}
                    ariaBusy={isSaving}
                    onChange={(nextChecked) => {
                      void handleToggle(flag.key, nextChecked);
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
```

## File: src/components/admin/users-table.tsx
```typescript
"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { AdminUserSummary } from "@/lib/admin-metrics";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function renderBidi(text: string) {
  return splitBidiRuns(text).map((part, idx) =>
    part.isLtr ? (
      <bdi key={idx} dir="ltr" className="inline-block">
        {part.value}
      </bdi>
    ) : (
      part.value
    )
  );
}

interface UsersTableProps {
  locale: Locale;
  currentUserId: string;
  copy: Dictionary["admin"]["usersTable"];
  users: AdminUserSummary[];
}

const PLAN_OPTIONS = ["STARTER", "PRO", "ENTERPRISE"] as const;
const ROLE_OPTIONS = ["USER", "ADMIN"] as const;

export function UsersTable({
  locale,
  currentUserId,
  copy,
  users,
}: UsersTableProps) {
  const router = useRouter();
  const [rows, setRows] = useState<AdminUserSummary[]>(users);
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const captionId = useId();
  const hintId = useId();

  useEffect(() => {
    setRows(users);
  }, [users]);

  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(intlLocale),
    [intlLocale]
  );
  const compactFormatter = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    [intlLocale]
  );

  const updateUserField = async (
    targetUserId: string,
    patch: { plan?: "STARTER" | "PRO" | "ENTERPRISE"; role?: "USER" | "ADMIN" }
  ) => {
    if (savingIds[targetUserId]) return;

    const snapshot = rows;
    setSavingIds((prev) => ({ ...prev, [targetUserId]: true }));
    setRows((prev) =>
      prev.map((item) =>
        item.id === targetUserId ? { ...item, ...patch } : item
      )
    );

    try {
      const response = await fetch(`/api/admin/users/${targetUserId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });

      const payload = (await response.json().catch(() => null)) as {
        user?: AdminUserSummary;
        error?: string;
      } | null;

      if (!response.ok || !payload?.user) {
        setRows(snapshot);
        toast.error(copy.updateError);
        return;
      }

      setRows((prev) =>
        prev.map((item) => (item.id === targetUserId ? payload.user! : item))
      );
      toast.success(copy.updateSuccess);
      router.refresh();
    } catch {
      setRows(snapshot);
      toast.error(copy.updateError);
    } finally {
      setSavingIds((prev) => ({ ...prev, [targetUserId]: false }));
    }
  };

  return (
    <section
      aria-label={copy.title}
      className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-1 text-start">
        <h2 className="text-base font-semibold tracking-tight text-zinc-100">
          {renderBidi(copy.title)}
        </h2>
        <p className="text-sm text-zinc-400">{copy.subtitle}</p>
        <p id={hintId} className="text-xs text-zinc-400 sm:hidden">
          {copy.scrollHint}
        </p>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        aria-describedby={hintId}
        className="min-w-0 w-full overflow-x-auto rounded-xl border border-white/10 bg-[#09090b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
      >
        <table className="w-full min-w-[640px] border-collapse text-start text-sm lg:min-w-full">
          <caption id={captionId} className="sr-only">
            {copy.caption}
          </caption>
          <thead>
            <tr className="border-b border-white/10 bg-[#121215]/70 text-xs font-medium text-zinc-400">
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colUser}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colPlan}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colRole}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colQuota}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colKeys}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-zinc-400"
                >
                  {copy.empty}
                </td>
              </tr>
            ) : (
              rows.map((user) => {
                const isSelf = user.id === currentUserId;
                const isSaving = Boolean(savingIds[user.id]);
                const usagePct =
                  user.tokenQuota > 0
                    ? Math.min(
                        100,
                        Math.round((user.tokensUsed / user.tokenQuota) * 100)
                      )
                    : 0;

                return (
                  <tr
                    key={user.id}
                    aria-busy={isSaving}
                    className={cn(
                      "transition-colors hover:bg-white/[0.02]",
                      isSaving && "opacity-75"
                    )}
                  >
                    <th
                      scope="row"
                      className="px-4 py-3.5 text-start font-normal align-middle"
                    >
                      <div className="flex flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <bdi dir="auto" className="font-medium text-zinc-100">
                            {user.name}
                          </bdi>
                          {isSelf ? (
                            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-300">
                              {copy.youBadge}
                            </span>
                          ) : null}
                          {isSaving ? (
                            <span
                              aria-live="polite"
                              className="text-xs text-zinc-400"
                            >
                              {copy.saving}
                            </span>
                          ) : null}
                        </div>
                        <span
                          dir="ltr"
                          className="inline-block font-mono text-xs text-zinc-400 tabular-nums"
                        >
                          {user.email}
                        </span>
                      </div>
                    </th>

                    <td className="px-4 py-3.5 align-middle">
                      <select
                        aria-label={`${copy.planLabelPrefix} ${user.email}`}
                        value={user.plan}
                        disabled={isSaving}
                        onChange={(event) => {
                          const nextPlan = event.target.value as
                            | "STARTER"
                            | "PRO"
                            | "ENTERPRISE";
                          void updateUserField(user.id, { plan: nextPlan });
                        }}
                        className="min-h-11 min-w-[132px] cursor-pointer rounded-lg border border-white/15 bg-[#121215] px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {PLAN_OPTIONS.map((planKey) => (
                          <option key={planKey} value={planKey}>
                            {copy.plans[planKey]}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex flex-col gap-1">
                        <select
                          aria-label={`${copy.roleLabelPrefix} ${user.email}`}
                          value={user.role}
                          disabled={isSaving || isSelf}
                          onChange={(event) => {
                            const nextRole = event.target.value as
                              | "USER"
                              | "ADMIN";
                            void updateUserField(user.id, { role: nextRole });
                          }}
                          className="min-h-11 min-w-[140px] self-start cursor-pointer rounded-lg border border-white/15 bg-[#121215] px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {ROLE_OPTIONS.map((roleKey) => (
                            <option key={roleKey} value={roleKey}>
                              {copy.roles[roleKey]}
                            </option>
                          ))}
                        </select>
                        {isSelf ? (
                          <span className="text-[11px] text-zinc-400">
                            {copy.selfRoleLocked}
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex min-w-[140px] flex-col gap-1.5">
                        <span className="text-xs font-medium text-zinc-200 tabular-nums">
                          {compactFormatter.format(user.tokensUsed)} /{" "}
                          {compactFormatter.format(user.tokenQuota)}
                        </span>
                        <div
                          role="progressbar"
                          aria-label={`${copy.quotaBarLabel}: ${user.email}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={usagePct}
                          className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                        >
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${usagePct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <span
                        dir="ltr"
                        className="inline-block font-mono text-xs font-medium text-zinc-300 tabular-nums"
                      >
                        {numberFormatter.format(user.apiKeysCount)}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
```

## File: src/components/home/features-bento.tsx
```typescript
import { QuixProgress } from "@/components/vendor/quix";
import { splitBidiRuns, type Dictionary, type Direction } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface FeaturesBentoProps {
  dir: Direction;
  dict: Dictionary;
}

function BidiText({ text }: { text: string }) {
  return (
    <>
      {splitBidiRuns(text).map((part, idx) =>
        part.isLtr ? (
          <bdi key={idx} dir="ltr" className="inline-block tabular-nums">
            {part.value}
          </bdi>
        ) : (
          part.value
        )
      )}
    </>
  );
}

export function FeaturesBento({ dir, dict }: FeaturesBentoProps) {
  const { features } = dict;

  return (
    <section id="features" className="border-b border-white/10 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl ps-4 pe-4 sm:ps-6 sm:pe-6">
        <div className="max-w-2xl text-start">
          <p className="text-xs font-medium text-emerald-400">
            {features.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance text-zinc-50 sm:text-3xl">
            {features.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-pretty text-zinc-400 sm:text-base">
            {features.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <article className="@container flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:p-6 lg:col-span-7">
            <div className="text-start">
              <h3 className="text-lg font-semibold text-zinc-50">
                {features.workflow.title}
              </h3>
              <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-zinc-400">
                {features.workflow.description}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-[#18181c] p-3.5 sm:p-4">
              <div className="w-full min-w-0 overflow-x-auto">
                <QuixProgress
                  type="step-segments"
                  dir={dir}
                  steps={features.workflow.steps}
                  current={2}
                  color="#10b981"
                  className="w-full"
                />
              </div>

              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                <span className="font-medium text-emerald-400">
                  {features.workflow.activeStage}
                </span>
                <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                  <code
                    dir="ltr"
                    className="max-w-full whitespace-normal break-words rounded bg-white/5 ps-2 pe-2 py-0.5 font-mono text-[11px] text-zinc-300"
                  >
                    {features.workflow.traceLine}
                  </code>
                  <bdi
                    dir="ltr"
                    className="inline-block shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 ps-2 pe-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-emerald-300"
                  >
                    {features.workflow.traceBadge}
                  </bdi>
                </div>
              </div>
            </div>
          </article>

          <article className="@container flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:p-6 lg:col-span-5">
            <div className="text-start">
              <h3 className="text-lg font-semibold text-zinc-50">
                {features.latency.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                {features.latency.description}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-[#18181c] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                <span className="whitespace-nowrap text-2xl font-semibold tracking-tight tabular-nums text-zinc-50 sm:text-3xl">
                  {features.latency.statValue}
                </span>
                <span className="text-xs text-zinc-400">
                  {features.latency.statLabel}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {features.latency.regions.map((region) => (
                  <div key={region.name} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span dir="ltr" className="font-mono text-zinc-300">
                        {region.name}
                      </span>
                      <bdi
                        dir="ltr"
                        className="inline-block font-mono font-medium tabular-nums text-zinc-400"
                      >
                        {region.ms}
                      </bdi>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-emerald-400/80"
                        style={{ width: `${region.width}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="@container flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:p-6 lg:col-span-5">
            <div className="text-start">
              <h3 className="text-lg font-semibold text-zinc-50">
                {features.rbac.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                {features.rbac.description}
              </p>
            </div>

            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#18181c]">
              {features.rbac.roles.map((item, idx) => (
                <div
                  key={item.role}
                  className="flex min-w-0 items-center justify-between gap-3 ps-4 pe-4 py-3 text-start"
                >
                  <div className="min-w-0">
                    <p
                      dir="ltr"
                      className="font-mono text-xs font-semibold text-zinc-100"
                    >
                      {item.role}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">
                      <BidiText text={item.scope} />
                    </p>
                  </div>
                  <bdi
                    dir="ltr"
                    className={cn(
                      "inline-block shrink-0 rounded-full ps-2.5 pe-2.5 py-0.5 font-mono text-[11px] font-medium",
                      idx === 0
                        ? "bg-zinc-100 text-zinc-950"
                        : idx === 1
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border border-white/10 bg-white/5 text-zinc-300"
                    )}
                  >
                    {item.badge}
                  </bdi>
                </div>
              ))}
            </div>
          </article>

          <article className="@container flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:p-6 lg:col-span-7">
            <div className="text-start">
              <h3 className="text-lg font-semibold text-zinc-50">
                {features.checkout.title}
              </h3>
              <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-zinc-400">
                <BidiText text={features.checkout.description} />
              </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 @md:grid-cols-2">
              <div className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#18181c] p-3.5 sm:p-4 text-start">
                <span className="text-xs font-medium text-zinc-400">
                  {features.checkout.diffTitle}
                </span>
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 ps-3 pe-3 py-2 text-xs text-zinc-300">
                    <span>{features.checkout.ltrName}</span>
                    <code
                      dir="ltr"
                      className="inline-block font-mono text-[11px] text-zinc-200"
                    >
                      {features.checkout.ltrCode}
                    </code>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 ps-3 pe-3 py-2 text-xs text-emerald-200">
                    <span>{features.checkout.rtlName}</span>
                    <code
                      dir="ltr"
                      className="inline-block font-mono text-[11px] text-emerald-200"
                    >
                      {features.checkout.rtlCode}
                    </code>
                  </div>
                </div>
              </div>

              <div className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#18181c] p-3.5 sm:p-4 text-start">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-300">
                    <BidiText text={features.checkout.invoiceTitle} />
                  </span>
                  <bdi
                    dir="ltr"
                    className="inline-block font-mono text-xs text-zinc-400"
                  >
                    {features.checkout.invoiceId}
                  </bdi>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <bdi
                    dir="ltr"
                    className="inline-block text-xl font-semibold tabular-nums text-zinc-50"
                  >
                    {features.checkout.amount}
                  </bdi>
                  <bdi
                    dir="ltr"
                    className="inline-block font-mono text-[11px] text-zinc-400"
                  >
                    {features.checkout.network}
                  </bdi>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
                  <span className="text-zinc-400 tabular-nums">
                    <BidiText text={features.checkout.confirmations} />
                  </span>
                  <span className="rounded-full bg-emerald-500/15 ps-2.5 pe-2.5 py-0.5 font-medium text-emerald-300">
                    {features.checkout.status}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
```

## File: src/components/home/hero-section.tsx
```typescript
import Link from "next/link";
import { HeroGlassCard } from "@/components/home/hero-glass-card";
import {
  splitBidiRuns,
  type Dictionary,
  type Direction,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
}

function BidiText({ text }: { text: string }) {
  return (
    <>
      {splitBidiRuns(text).map((part, idx) =>
        part.isLtr ? (
          <bdi key={idx} dir="ltr" className="inline-block tabular-nums">
            {part.value}
          </bdi>
        ) : (
          part.value
        )
      )}
    </>
  );
}

function TetherMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 339.43 295.27"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path
        d="m62.15 1.45-61.89 130a2.52 2.52 0 0 0 .54 2.94l167.15 160.17a2.55 2.55 0 0 0 3.53 0L338.63 134.4a2.52 2.52 0 0 0 .54-2.94l-61.89-130A2.5 2.5 0 0 0 275 0H64.45a2.5 2.5 0 0 0-2.3 1.45Z"
        fill="#50af95"
        fillRule="evenodd"
      />
      <path
        d="M191.19 144.8c-1.2.09-7.4.46-21.23.46-11 0-18.81-.33-21.55-.46-42.51-1.87-74.24-9.27-74.24-18.13s31.73-16.25 74.24-18.15v28.91c2.78.2 10.74.67 21.74.67 13.2 0 19.81-.55 21-.66v-28.9c42.42 1.89 74.08 9.29 74.08 18.13s-31.65 16.24-74.08 18.12Zm0-39.25V79.68h59.2V40.23H89.21v39.45h59.19v25.86c-48.11 2.21-84.29 11.74-84.29 23.16s36.18 20.94 84.29 23.16v82.9h42.78v-82.93c48-2.21 84.12-11.73 84.12-23.14s-36.09-20.93-84.12-23.15Zm0 0Z"
        fill="#fff"
        fillRule="evenodd"
      />
    </svg>
  );
}

function UsdcMark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path
        d="M48 95C73.9574 95 95 73.9574 95 48C95 22.0426 73.9574 1 48 1C22.0426 1 1 22.0426 1 48C1 73.9574 22.0426 95 48 95Z"
        fill="#0B53BF"
      />
      <path
        d="M56.4609 13.7778V19.8291C68.5341 23.4716 77.3759 34.6928 77.3759 47.9997C77.3759 61.3066 68.5341 72.5278 56.4609 76.1703V82.2216C71.8534 78.4616 83.2509 64.5672 83.2509 47.9997C83.2509 31.4322 71.8534 17.5378 56.4609 13.7778Z"
        fill="white"
      />
      <path
        d="M18.625 47.9997C18.625 34.6928 27.4669 23.4716 39.54 19.8291V13.7778C24.1475 17.5378 12.75 31.4322 12.75 47.9997C12.75 64.5672 24.1475 78.4616 39.54 82.2216V76.1703C27.4669 72.5572 18.625 61.3066 18.625 47.9997Z"
        fill="white"
      />
      <path
        d="M60.6319 54.5506C60.6319 42.5362 41.8025 47.4713 41.8025 40.8325C41.8025 38.4531 43.7119 36.9256 47.3544 36.9256C51.7019 36.9256 53.2 39.0406 53.67 41.89H59.6625C59.1279 36.5426 56.0588 33.1662 50.9382 32.1604V27.4375H45.0632V31.9918C39.4534 32.7062 35.9275 35.973 35.9275 40.8325C35.9275 52.9056 54.7863 48.3819 54.7863 54.9031C54.7863 57.3706 52.4069 59.0156 48.3825 59.0156C43.1244 59.0156 41.3913 56.695 40.745 53.4931H34.8994C35.2781 59.3502 38.8897 63.0159 45.0632 63.9307V68.5625H50.9382V63.9923C56.9633 63.2139 60.6319 59.7089 60.6319 54.5506Z"
        fill="white"
      />
    </svg>
  );
}

function GithubMark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 1024 1024"
      fill="none"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 0C3.58 0 0 3.58 0 8C0 11.54 2.29 14.53 5.47 15.59C5.87 15.66 6.02 15.42 6.02 15.21C6.02 15.02 6.01 14.39 6.01 13.72C4 14.09 3.48 13.23 3.32 12.78C3.23 12.55 2.84 11.84 2.5 11.65C2.22 11.5 1.82 11.13 2.49 11.12C3.12 11.11 3.57 11.7 3.72 11.94C4.44 13.15 5.59 12.81 6.05 12.6C6.12 12.08 6.33 11.73 6.56 11.53C4.78 11.33 2.92 10.64 2.92 7.58C2.92 6.71 3.23 5.99 3.74 5.43C3.66 5.23 3.38 4.41 3.82 3.31C3.82 3.31 4.49 3.1 6.02 4.13C6.66 3.95 7.34 3.86 8.02 3.86C8.7 3.86 9.38 3.95 10.02 4.13C11.55 3.09 12.22 3.31 12.22 3.31C12.66 4.41 12.38 5.23 12.3 5.43C12.81 5.99 13.12 6.7 13.12 7.58C13.12 10.65 11.25 11.33 9.47 11.53C9.76 11.78 10.01 12.26 10.01 13.01C10.01 14.08 10 14.94 10 15.21C10 15.42 10.15 15.67 10.55 15.59C13.71 14.53 16 11.53 16 8C16 3.58 12.42 0 8 0Z"
        transform="scale(64)"
        fill="#fafafa"
      />
    </svg>
  );
}

export function HeroSection({ locale, dir, dict }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 ps-4 pe-4 py-14 sm:ps-6 sm:pe-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
        <div className="flex min-w-0 flex-col items-start text-start lg:col-span-7">
          <p className="text-xs font-medium text-emerald-400">
            <BidiText text={dict.hero.badge} />
          </p>

          <h1
            className={cn(
              "mt-3 max-w-[26ch] text-3xl font-semibold text-balance text-zinc-50 sm:max-w-[24ch] sm:text-5xl lg:text-[3.125rem]",
              locale === "fa"
                ? "leading-[1.28]"
                : "leading-[1.1] tracking-tight"
            )}
          >
            <BidiText text={dict.hero.headline} />
          </h1>

          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-pretty text-zinc-400 sm:text-lg">
            <BidiText text={dict.hero.subtitle} />
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/register`}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-zinc-100 ps-5 pe-5 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              {dict.hero.primaryCta}
            </Link>

            <Link
              href={`/${locale}#pricing`}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#121215] ps-5 pe-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-900 hover:text-white"
            >
              {dict.hero.secondaryCta}
            </Link>
          </div>

          <div className="mt-10 w-full max-w-lg border-t border-white/10 pt-6">
            <p className="mb-3 text-xs font-medium text-zinc-400">
              {dict.hero.trustLabel}
            </p>
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-300">
              <span className="inline-flex items-center gap-2">
                <TetherMark />
                <span lang="en" dir="ltr">
                  USDT
                </span>
              </span>
              <span className="inline-flex items-center gap-2">
                <UsdcMark />
                <span lang="en" dir="ltr">
                  USDC
                </span>
              </span>
              <span className="inline-flex items-center gap-2">
                <GithubMark />
                <span lang="en" dir="ltr">
                  GitHub
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <HeroGlassCard dir={dir} copy={dict.hero.glass} />
        </div>
      </div>
    </section>
  );
}
```

## File: src/components/home/pricing-section.tsx
```typescript
"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CreditCard } from "lucide-react";
import { QuixToggle } from "@/components/vendor/quix";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface PricingSectionProps {
  locale: Locale;
  dict: Dictionary;
}

function BidiText({ text }: { text: string }) {
  return (
    <>
      {splitBidiRuns(text).map((part, idx) =>
        part.isLtr ? (
          <bdi key={idx} dir="ltr" className="inline-block tabular-nums">
            {part.value}
          </bdi>
        ) : (
          part.value
        )
      )}
    </>
  );
}

export function PricingSection({ locale, dict }: PricingSectionProps) {
  const [isAnnual, setIsAnnual] = useState(false);
  const { pricing } = dict;

  return (
    <section id="pricing" className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl ps-4 pe-4 sm:ps-6 sm:pe-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl text-start">
            <p className="text-xs font-medium text-emerald-400">
              {pricing.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance text-zinc-50 sm:text-3xl">
              {pricing.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-pretty text-zinc-400 sm:text-base">
              {pricing.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#121215] ps-3 pe-3 py-1.5 text-xs font-medium text-zinc-300">
              <CreditCard className="size-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                <BidiText text={pricing.paymentBadge} />
              </span>
            </div>

            <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#121215] p-1.5 sm:ps-3 sm:pe-3">
              <button
                type="button"
                onClick={() => setIsAnnual(false)}
                aria-pressed={!isAnnual}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg ps-3 pe-3 py-2 text-xs font-medium transition-colors",
                  !isAnnual ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                {pricing.monthly}
              </button>

              <QuixToggle
                type="gradient-dot"
                checked={isAnnual}
                onChange={setIsAnnual}
                color="#10b981"
                size={44}
                className="cursor-pointer"
              />

              <button
                type="button"
                onClick={() => setIsAnnual(true)}
                aria-pressed={isAnnual}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg ps-3 pe-3 py-2 text-xs font-medium transition-colors",
                  isAnnual ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                <span>{pricing.annual}</span>
                <span className="rounded-full bg-emerald-500/15 ps-2 pe-2 py-0.5 text-[11px] font-medium text-emerald-300">
                  {pricing.saveBadge}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pricing.tiers.map((tier) => {
            const activePrice = isAnnual ? tier.annualPrice : tier.monthlyPrice;
            const isHighlighted = Boolean(tier.highlighted);

            return (
              <article
                key={tier.id}
                className={cn(
                  "flex min-w-0 flex-col justify-between gap-8 rounded-2xl border p-5 sm:p-6 text-start",
                  isHighlighted
                    ? "border-emerald-500/40 bg-[#15151a]"
                    : "border-white/10 bg-[#121215]"
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-zinc-50">
                      {tier.name}
                    </h3>
                    {isHighlighted ? (
                      <span className="rounded-md border border-white/15 bg-white/5 ps-2.5 pe-2.5 py-0.5 text-[11px] font-medium text-zinc-200">
                        {pricing.popularBadge}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2 text-sm text-zinc-400">
                    {tier.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 border-b border-white/10 pb-6">
                    <bdi
                      dir="ltr"
                      className="inline-block text-4xl font-semibold tracking-tight tabular-nums text-zinc-50"
                    >
                      {activePrice}
                    </bdi>
                    <span className="text-sm text-zinc-400">
                      {pricing.perMonth}
                    </span>
                    {isAnnual && !tier.isFree ? (
                      <span className="ms-auto text-xs text-zinc-400">
                        {pricing.billedAnnually}
                      </span>
                    ) : null}
                  </div>

                  <ul className="mt-6 flex flex-col gap-3">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-zinc-300"
                      >
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>
                          <BidiText text={feature} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/${locale}/register`}
                  className={cn(
                    "inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl ps-4 pe-4 py-2.5 text-sm font-medium transition-colors",
                    isHighlighted
                      ? "bg-zinc-100 text-zinc-950 hover:bg-zinc-200"
                      : "border border-white/15 bg-[#18181c] text-zinc-100 hover:bg-zinc-800"
                  )}
                >
                  {pricing.cta}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
```

## File: src/components/layout/footer.tsx
```typescript
import Link from "next/link";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

function FooterBrandMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-5 shrink-0 text-zinc-100"
    >
      <path
        d="M12 2.75L20 7.37V16.63L12 21.25L4 16.63V7.37L12 2.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.25L16.1 12L12 16.75L7.9 12L12 7.25Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#09090b]">
      <div className="mx-auto w-full max-w-7xl ps-4 pe-4 py-12 sm:ps-6 sm:pe-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="flex flex-col items-start gap-4 text-start md:col-span-5">
            <Link
              href={`/${locale}`}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-zinc-100"
            >
              <FooterBrandMark />
              <span>{dict.appName}</span>
            </Link>
            <p className="max-w-[38ch] text-sm leading-relaxed text-zinc-400">
              {dict.footer.tagline}
            </p>
            <LocaleSwitcher
              currentLocale={locale}
              ariaLabel={dict.switcher.label}
              labels={{ fa: dict.switcher.fa, en: dict.switcher.en }}
            />
          </div>

          <nav
            aria-label={dict.footer.productTitle}
            className="flex flex-col gap-2 text-start md:col-span-3"
          >
            <p className="text-xs font-semibold text-zinc-200">
              {dict.footer.productTitle}
            </p>
            <ul className="flex flex-col gap-1 text-sm text-zinc-400">
              <li>
                <Link
                  href={`/${locale}#features`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.features}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}#pricing`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.pricing}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/dashboard`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.dashboard}
                </Link>
              </li>
            </ul>
          </nav>

          <nav
            aria-label={dict.footer.resourcesTitle}
            className="flex flex-col gap-2 text-start md:col-span-4"
          >
            <p className="text-xs font-semibold text-zinc-200">
              {dict.footer.resourcesTitle}
            </p>
            <ul className="flex flex-col gap-1 text-sm text-zinc-400">
              <li>
                <Link
                  href={`/${locale}/blog`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.blog}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/login`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.login}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/register`}
                  className="inline-flex min-h-11 cursor-pointer items-center py-2 transition-colors hover:text-zinc-100"
                >
                  {dict.nav.getStarted}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-400">
          <p>{dict.footer.copyright}</p>
          <p>
            {splitBidiRuns(dict.footer.settlementNote).map((part, idx) =>
              part.isLtr ? (
                <bdi key={idx} dir="ltr" className="inline-block tabular-nums">
                  {part.value}
                </bdi>
              ) : (
                part.value
              )
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
```

## File: src/lib/utils.ts
```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

## File: src/proxy.ts
```typescript
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isValidLocale, type Locale } from "@/lib/i18n";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

function matchesRoutePrefix(subPath: string, prefix: string): boolean {
  return subPath === prefix || subPath.startsWith(`${prefix}/`);
}

function redirectToLocalePath(request: NextRequest, pathname: string) {
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = pathname;
  redirectUrl.search = "";
  return NextResponse.redirect(redirectUrl);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const firstSegment = pathname.split("/").filter(Boolean)[0] ?? "";

  if (!isValidLocale(firstSegment)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname =
      pathname === "/" ? `/${defaultLocale}` : `/${defaultLocale}${pathname}`;
    return NextResponse.redirect(redirectUrl);
  }

  const locale: Locale = firstSegment;
  const subPath = pathname.slice(`/${locale}`.length) || "/";

  const isDashboardRoute = matchesRoutePrefix(subPath, "/dashboard");
  const isAdminRoute = matchesRoutePrefix(subPath, "/admin");
  const isAuthRoute =
    matchesRoutePrefix(subPath, "/login") ||
    matchesRoutePrefix(subPath, "/register");

  if (!isDashboardRoute && !isAdminRoute && !isAuthRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if ((isDashboardRoute || isAdminRoute) && !session) {
    return redirectToLocalePath(request, `/${locale}/login`);
  }

  if (isAdminRoute && session && session.role !== "ADMIN") {
    return redirectToLocalePath(request, `/${locale}/dashboard`);
  }

  if (isAuthRoute && session) {
    const destination =
      session.role === "ADMIN" ? `/${locale}/admin` : `/${locale}/dashboard`;
    return redirectToLocalePath(request, destination);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|_next(?:/|$)|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.[^/]+$).*)",
  ],
};
```

## File: next.config.ts
```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      html2canvas: "html2canvas-pro",
    },
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve = config.resolve ?? {};
      const currentAlias =
        config.resolve.alias && !Array.isArray(config.resolve.alias)
          ? config.resolve.alias
          : {};
      config.resolve.alias = {
        ...currentAlias,
        html2canvas: "html2canvas-pro",
      };
    }
    return config;
  },
};

export default nextConfig;
```

## File: prisma/schema.prisma
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model User {
  id             String          @id @default(cuid())
  email          String          @unique
  name           String
  passwordHash   String
  role           String          @default("USER")
  plan           String          @default("STARTER")
  tokenQuota     Int             @default(100000)
  tokensUsed     Int             @default(0)
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt
  apiKeys        ApiKey[]
  usageLogs      UsageLog[]
  cryptoInvoices CryptoInvoice[]
}

model ApiKey {
  id         String    @id @default(cuid())
  userId     String
  user       User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  name       String
  keyPrefix  String
  keyHash    String    @unique
  scope      String    @default("INFERENCE")
  isActive   Boolean   @default(true)
  lastUsedAt DateTime?
  createdAt  DateTime  @default(now())

  @@index([userId])
}

model UsageLog {
  id         String   @id @default(cuid())
  userId     String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  endpoint   String
  region     String
  tokens     Int
  latencyMs  Int
  statusCode Int
  createdAt  DateTime @default(now())

  @@index([userId, createdAt])
  @@index([createdAt])
}

model CryptoInvoice {
  id             String    @id @default(cuid())
  invoiceCode    String    @unique
  userId         String
  user           User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  plan           String
  amountUsd      Int
  asset          String
  network        String
  depositAddress String
  status         String    @default("PENDING")
  txHash         String?
  confirmedAt    DateTime?
  createdAt      DateTime  @default(now())

  @@index([userId, createdAt])
  @@index([status])
}

model SystemFlag {
  key       String   @id
  enabled   Boolean  @default(true)
  updatedAt DateTime @updatedAt
}
```

## File: src/app/[locale]/page.tsx
```typescript
import { notFound } from "next/navigation";
import { FeaturesBento } from "@/components/home/features-bento";
import { HeroSection } from "@/components/home/hero-section";
import { PricingSection } from "@/components/home/pricing-section";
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
      <FeaturesBento dir={dir} dict={dict} />
      <PricingSection locale={locale} dict={dict} />
    </main>
  );
}
```

## File: src/app/globals.css
```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

:root {
  --bg-canvas: #09090b;
  --bg-surface: #121215;
  --fg-primary: #fafafa;
  --fg-muted: #a1a1aa;
  --border-subtle: #27272a;
  --border-control: #52525b;
  --font-sans-active: var(--font-vazirmatn), var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-sans: var(--font-sans-active);
  color-scheme: dark;
  scrollbar-color: #52525b #09090b;
  --border-strong: oklch(15% 0 0 / 0.12);
  --neon: oklch(80% 0.22 145);
  --success: oklch(70% 0.18 155);
  --warning: oklch(78% 0.18 75);
  --glass-bg: oklch(99% 0 0 / 0.55);
  --glass-border: oklch(15% 0 0 / 0.08);
  --glass-strong-bg: rgb(255 255 255 / 0.7);
  --glass-thin-bg: rgb(255 255 255 / 0.45);
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --radius: 0.625rem;
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}

html[lang="fa"] {
  --font-sans-active: var(--font-vazirmatn), var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-sans: var(--font-sans-active);
}

html[lang="en"] {
  --font-sans-active: var(--font-inter), var(--font-vazirmatn), ui-sans-serif, system-ui, sans-serif;
  --font-sans: var(--font-sans-active);
}

@theme inline {
  --font-sans: var(--font-sans-active);
  --font-vazirmatn: var(--font-vazirmatn);
  --font-inter: var(--font-inter);
  --color-canvas: var(--bg-canvas);
  --color-surface: var(--bg-surface);
  --color-foreground: var(--fg-primary);
  --color-muted: var(--fg-muted);
  --color-border-subtle: var(--border-subtle);
  --color-border-control: var(--border-control);
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
  --color-border-strong: var(--border-strong);
  --color-neon: var(--neon);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --animate-marquee: marquee 30s linear infinite;
  --animate-marquee-vertical: marquee-vertical 30s linear infinite;
  --animate-shimmer: shimmer 2.5s linear infinite;
  --font-heading: var(--font-sans-active);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --color-background: var(--background);
  --color-glass-thin-bg: var(--glass-thin-bg);
  --color-glass-strong-bg: var(--glass-strong-bg);
  --color-glass-border: var(--glass-border);
  --color-glass-bg: var(--glass-bg);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);
  @keyframes marquee {
  from {
    transform: translateX(0);
    }
  to {
    transform: translateX(calc(-100% - var(--gap, 1rem)));
    }
  }
  @keyframes marquee-vertical {
  from {
    transform: translateY(0);
    }
  to {
    transform: translateY(calc(-100% - var(--gap, 1rem)));
    }
  }
  @keyframes shimmer {
  from {
    background-position: 200% 0;
    }
  to {
    background-position: -200% 0;
    }
  }
}

@layer base {
  html {
    background-color: var(--bg-canvas);
    color: var(--fg-primary);
    color-scheme: dark;
    font-family: var(--font-sans-active);
  }

  body {
    background-color: var(--bg-canvas);
    color: var(--fg-primary);
    font-family: var(--font-sans-active);
    line-height: 1.5;
    text-align: start;
    -webkit-font-smoothing: antialiased;
  }

  :where(a:any-link, button):focus-visible {
    outline: 2px solid var(--fg-primary);
    outline-offset: 2px;
  }

  @media (forced-colors: active) {
    :where(a:any-link, button):focus-visible {
      outline: 2px solid Highlight;
    }
  }
  * {
    @apply border-border outline-ring/50;
  }
}

.dark {
  --border-strong: rgb(255 255 255 / 0.1);
  --neon: oklch(80% 0.22 145);
  --success: oklch(70% 0.18 155);
  --warning: oklch(78% 0.18 75);
  --glass-bg: rgb(28 28 28 / 0.55);
  --glass-border: rgb(255 255 255 / 0.08);
  --glass-strong-bg: rgb(28 28 28 / 0.6);
  --glass-thin-bg: rgb(21 21 21 / 0.45);
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: oklch(0.556 0 0);
}

@utility scrollbar-hide {
  &::-webkit-scrollbar {
    display: none;
  }
    scrollbar-width: none;
}

@utility mask-radial-fade {
    mask-image: radial-gradient(ellipse at center, black 40%, transparent 75%);
}

@utility mask-b-fade {
    mask-image: linear-gradient(to bottom, black 60%, transparent);
}

@utility glass {
    background: var(--glass-bg);
    backdrop-filter: blur(20px) saturate(160%);
    border: 1px solid var(--glass-border);
    box-shadow: 0 1px 0 0 rgb(255 255 255 / 0.06) inset, 0 24px 60px -24px rgb(0 0 0 / 0.45);
}

@utility glass-strong {
    background: var(--glass-strong-bg);
    backdrop-filter: blur(16px);
}

@utility glass-thin {
    background: var(--glass-thin-bg);
    backdrop-filter: blur(12px);
    border: 1px solid var(--glass-border);
}

@utility press {
    transition: transform 120ms var(--ease-out);
  &:active {
    transform: scale(0.97);
  }
}
```

## File: src/components/home/hero-glass-card.tsx
```typescript
"use client";

import { Component, type ReactNode, useEffect, useState } from "react";
import {
  type CaptureFunction,
  GlassCard,
  LiquidGlassContainer,
} from "react-webgl-liquid-glass";
import { QuixLoader } from "@/components/vendor/quix";
import type { Dictionary, Direction } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type HeroGlassCopy = Dictionary["hero"]["glass"];
type TabKey = "audit" | "pipeline";

const captureWithHtml2CanvasPro: CaptureFunction = async (
  element,
  { scale, onclone, ignoreElements },
) => {
  const { default: html2canvas } = await import("html2canvas-pro");
  return html2canvas(element, {
    backgroundColor: null,
    scale,
    useCORS: true,
    allowTaint: false,
    logging: false,
    onclone,
    ignoreElements,
  });
};

const GLASS_CONTAINER_DEFAULTS = {
  capture: captureWithHtml2CanvasPro,
};

interface HeroGlassCardProps {
  dir: Direction;
  copy: HeroGlassCopy;
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class GlassErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function ArchitecturalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        borderRadius: "24px",
        backgroundColor: "#0b0b0f",
        backgroundImage:
          "radial-gradient(circle at 18% 22%, rgba(16, 185, 129, 0.34), transparent 52%), radial-gradient(circle at 86% 78%, rgba(250, 250, 250, 0.16), transparent 48%)",
      }}
    >
      <svg
        width="480"
        height="420"
        viewBox="0 0 480 420"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <pattern
            id="hero-arch-grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="480" height="420" fill="url(#hero-arch-grid)" />
        <circle
          cx="116"
          cy="104"
          r="92"
          stroke="rgba(52, 211, 153, 0.36)"
          strokeWidth="1.25"
        />
        <circle
          cx="374"
          cy="318"
          r="108"
          stroke="rgba(255, 255, 255, 0.18)"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="210"
          x2="480"
          y2="210"
          stroke="rgba(52, 211, 153, 0.22)"
          strokeWidth="1"
        />
        <line
          x1="240"
          y1="0"
          x2="240"
          y2="420"
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

function GlassPreviewContent({
  dir,
  copy,
  activeTab,
  onSelectTab,
  paused,
}: {
  dir: Direction;
  copy: HeroGlassCopy;
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  paused: boolean;
}) {
  const activeSpec = copy.tabs[activeTab];
  const throughputPercent =
    activeTab === "audit" ? copy.throughputPercent : Math.min(94, copy.throughputPercent + 10);

  return (
    <div dir={dir} className="flex min-w-0 flex-col gap-4 text-start">
      <div
        className="flex min-w-0 flex-wrap items-center justify-between gap-2 pb-3"
        style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
            }}
          >
            <QuixLoader
              type="dot-sparkle"
              size={20}
              color="#34d399"
              paused={paused}
            />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="text-xs font-semibold" style={{ color: "#fafafa" }}>
              {copy.windowTitle}
            </span>
            <span className="text-[11px]" style={{ color: "#34d399" }}>
              {copy.engineStatus}
            </span>
          </div>
        </div>

        <div
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full ps-2.5 pe-2.5 py-1 text-xs font-medium tabular-nums"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            color: "#fafafa",
          }}
        >
          <span>{copy.latencyLabel}</span>
          <bdi dir="ltr" className="inline-block font-mono tabular-nums">
            {copy.latencyMetric}
          </bdi>
          <span>:</span>
          <bdi dir="ltr" className="inline-block font-mono tabular-nums">
            {copy.latencyValue}
          </bdi>
        </div>
      </div>

      <div
        role="tablist"
        aria-label={copy.windowTitle}
        className="grid grid-cols-2 gap-1.5 rounded-xl p-1"
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.65)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        {(["audit", "pipeline"] as const).map((tabKey) => {
          const isSelected = activeTab === tabKey;
          return (
            <button
              key={tabKey}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectTab(tabKey)}
              className={cn(
                "min-h-11 cursor-pointer rounded-lg ps-3 pe-3 py-2 text-xs transition-colors",
                isSelected ? "font-semibold" : "font-medium"
              )}
              style={
                isSelected
                  ? {
                      backgroundColor: "#fafafa",
                      color: "#09090b",
                    }
                  : {
                      backgroundColor: "transparent",
                      color: "#a1a1aa",
                    }
              }
            >
              {copy.tabs[tabKey].label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className="flex min-w-0 flex-col gap-3 rounded-xl p-3 sm:p-3.5"
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.72)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium" style={{ color: "#a1a1aa" }}>
            {activeSpec.promptLabel}
          </span>
          <span
            className="text-[11px] font-medium tabular-nums"
            style={{ color: "#a1a1aa" }}
          >
            {activeSpec.metaParts.map((part, idx) =>
              part.dir === "ltr" ? (
                <bdi
                  key={idx}
                  dir="ltr"
                  className={cn(
                    "inline-block tabular-nums",
                    part.mono && "font-mono"
                  )}
                >
                  {part.text}
                </bdi>
              ) : (
                part.text
              )
            )}
          </span>
        </div>

        <p
          className="rounded-lg p-2.5 text-xs leading-relaxed text-start break-words"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            color: "#e4e4e7",
          }}
        >
          {activeSpec.promptParts.map((part, idx) =>
            part.mono ? (
              <code
                key={idx}
                dir="ltr"
                className="inline-block max-w-full break-all rounded bg-white/10 ps-1.5 pe-1.5 py-0.5 font-mono text-[11px] text-emerald-200"
              >
                {part.text}
              </code>
            ) : (
              part.text
            )
          )}
        </p>

        <p className="text-xs font-medium" style={{ color: "#34d399" }}>
          {activeSpec.status}
        </p>
      </div>

      <div
        className="flex min-w-0 flex-col gap-2 rounded-xl p-3"
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.58)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span style={{ color: "#a1a1aa" }}>{copy.throughputLabel}</span>
          <bdi
            dir="ltr"
            className="inline-block font-mono font-medium tabular-nums"
            style={{ color: "#fafafa" }}
          >
            {copy.throughputValue}
          </bdi>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
          role="progressbar"
          aria-valuenow={throughputPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={copy.throughputLabel}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${throughputPercent}%`,
              backgroundImage: "linear-gradient(90deg, #10b981, #34d399)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function HeroGlassCard({ dir, copy }: HeroGlassCardProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("audit");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  const previewNode = (
    <GlassPreviewContent
      dir={dir}
      copy={copy}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      paused={prefersReducedMotion}
    />
  );

  const fallbackPanel = (
    <div
      className="relative rounded-[22px] p-4 backdrop-blur-xl sm:p-5"
      style={{
        backgroundColor: "rgba(18, 18, 21, 0.82)",
        border: "1px solid rgba(255, 255, 255, 0.14)",
        boxShadow:
          "inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 20px 50px rgba(0, 0, 0, 0.5)",
      }}
    >
      {previewNode}
    </div>
  );

  return (
    <div className="relative min-w-0 w-full">
      <LiquidGlassContainer
        defaults={GLASS_CONTAINER_DEFAULTS}
        className="relative overflow-hidden p-3 sm:p-5"
        style={{
          borderRadius: "24px",
          backgroundColor: "#0b0b0f",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <ArchitecturalBackdrop />
        <GlassErrorBoundary fallback={fallbackPanel}>
          <GlassCard
            capture={captureWithHtml2CanvasPro}
            radius={28}
            blur={38}
            distortion={28}
            zoom={22}
            chromaticAberration={22}
            frost={6}
            light={32}
            edgeGlow={42}
            edgeWidth={24}
            tint={82}
            alpha={96}
            maxDpr={1.25}
            targetFps={30}
            contentClassName="min-w-0 sm:p-2"
            style={{
              padding: 12,
              color: "#fafafa",
              width: "100%",
            }}
            fallbackStyle={{
              background: "rgba(18, 18, 21, 0.8)",
              boxShadow:
                "inset 0 0 0 1px rgba(255, 255, 255, 0.16), inset 0 1px 12px rgba(255, 255, 255, 0.08)",
            }}
          >
            {previewNode}
          </GlassCard>
        </GlassErrorBoundary>
      </LiquidGlassContainer>
    </div>
  );
}
```

## File: src/components/layout/navbar.tsx
```typescript
"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { LocaleSwitcher } from "@/components/locale-switcher";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface NavbarUser {
  name: string;
  role: "USER" | "ADMIN";
}

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
  user?: NavbarUser | null;
}

function BrandMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-6 shrink-0 text-zinc-100"
    >
      <path
        d="M12 2.75L20 7.37V16.63L12 21.25L4 16.63V7.37L12 2.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.25L16.1 12L12 16.75L7.9 12L12 7.25Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Navbar({ locale, dict, user = null }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const mobileMenuId = useId();
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        toast.error(dict.nav.logoutError);
        return;
      }

      setMobileOpen(false);
      const isProtectedRoute =
        pathname === `/${locale}/dashboard` ||
        pathname.startsWith(`/${locale}/dashboard/`) ||
        pathname === `/${locale}/admin` ||
        pathname.startsWith(`/${locale}/admin/`);

      if (isProtectedRoute) {
        router.push(`/${locale}/login`);
      }
      router.refresh();
    } catch {
      toast.error(dict.nav.logoutError);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const navLinks = [
    { href: `/${locale}#features`, label: dict.nav.features, isAnchor: true },
    { href: `/${locale}#pricing`, label: dict.nav.pricing, isAnchor: true },
    { href: `/${locale}/blog`, label: dict.nav.blog, isAnchor: false },
    { href: `/${locale}/dashboard`, label: dict.nav.dashboard, isAnchor: false },
  ] as const;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#09090b]/95">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 ps-4 pe-4 sm:ps-6 sm:pe-6">
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg ps-1 pe-1 text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-90"
        >
          <BrandMark />
          <span>{dict.appName}</span>
        </Link>

        <nav
          aria-label={dict.nav.ariaLabel}
          className="hidden items-center gap-2 md:flex lg:gap-4"
        >
          {navLinks.map((item) => {
            const isActive =
              !item.isAnchor &&
              (pathname === item.href || pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center rounded-lg ps-2.5 pe-2.5 whitespace-nowrap text-sm font-medium transition-colors",
                  isActive
                    ? "text-zinc-50"
                    : "text-zinc-400 hover:text-zinc-100"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-3">
          <LocaleSwitcher
            currentLocale={locale}
            ariaLabel={dict.switcher.label}
            labels={{ fa: dict.switcher.fa, en: dict.switcher.en }}
          />
          {user ? (
            <>
              <span className="hidden max-w-[9rem] truncate ps-1 pe-1 text-xs font-medium text-zinc-400 xl:inline">
                {user.name}
              </span>
              {user.role === "ADMIN" ? (
                <Link
                  href={`/${locale}/admin`}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-white/10 bg-[#121215] ps-3.5 pe-3.5 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white"
                >
                  {dict.nav.admin}
                </Link>
              ) : null}
              <Link
                href={`/${locale}/dashboard`}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-zinc-100 ps-4 pe-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                {dict.nav.dashboard}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 ps-3.5 pe-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  {isLoggingOut ? dict.nav.loggingOut : dict.nav.logout}
                </span>
              </button>
            </>
          ) : (
            <>
              <Link
                href={`/${locale}/login`}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg ps-3.5 pe-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                {dict.nav.login}
              </Link>
              <Link
                href={`/${locale}/register`}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-zinc-100 ps-4 pe-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                {dict.nav.getStarted}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls={mobileMenuId}
          aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
          className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#121215] ps-3 pe-3 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white md:hidden"
        >
          {mobileOpen ? (
            <X className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <Menu className="size-4 shrink-0" aria-hidden="true" />
          )}
          <span>{dict.nav.menuLabel}</span>
        </button>
      </div>

      {mobileOpen ? (
        <div
          id={mobileMenuId}
          className="border-t border-white/10 bg-[#09090b] ps-4 pe-4 pb-5 pt-3 md:hidden"
        >
          <nav
            aria-label={dict.nav.mobileAriaLabel}
            className="flex flex-col gap-1"
          >
            {navLinks.map((item) => {
              const isActive =
                !item.isAnchor &&
                (pathname === item.href || pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center rounded-lg ps-3 pe-3 py-2 text-start text-sm font-medium transition-colors",
                    isActive
                      ? "bg-white/10 text-zinc-50"
                      : "text-zinc-300 hover:bg-white/5 hover:text-zinc-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between gap-3">
              <LocaleSwitcher
                currentLocale={locale}
                ariaLabel={dict.switcher.label}
                labels={{ fa: dict.switcher.fa, en: dict.switcher.en }}
              />
              {user ? (
                <span className="max-w-[11rem] truncate text-xs font-medium text-zinc-300">
                  {user.name}
                </span>
              ) : null}
            </div>
            {user ? (
              <div className="flex flex-col gap-2">
                <div
                  className={cn(
                    "grid gap-2.5",
                    user.role === "ADMIN" ? "grid-cols-2" : "grid-cols-1"
                  )}
                >
                  <Link
                    href={`/${locale}/dashboard`}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-zinc-100 ps-3 pe-3 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
                  >
                    {dict.nav.dashboard}
                  </Link>
                  {user.role === "ADMIN" ? (
                    <Link
                      href={`/${locale}/admin`}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#121215] ps-3 pe-3 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white"
                    >
                      {dict.nav.admin}
                    </Link>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#121215] ps-3 pe-3 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut className="size-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isLoggingOut ? dict.nav.loggingOut : dict.nav.logout}
                  </span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href={`/${locale}/login`}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#121215] ps-3 pe-3 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white"
                >
                  {dict.nav.login}
                </Link>
                <Link
                  href={`/${locale}/register`}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-zinc-100 ps-3 pe-3 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  {dict.nav.getStarted}
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
```

## File: .gitignore
```
node_modules/
.next/
.env
.env.local
*.db
*.db-journal
DEBUG.md
setup.bat
.adal/
.aider-desk/
.augment/
.roo/
.trae/
.windsurf/
.claude/
.vercel
.env*
```

## File: VENDOR_INDEX.md
```markdown
# Vendor Components Index

Import from `@/components/vendor/quix`:

- `QuixProgress`: `type` = `"timeline" | "step-segments" | "ring-list" | "checklist" | "storage-bar" | "file-upload" | "install" | "half-arc"`; props: `type`, `color?`, `steps?: string | readonly string[]`, `details?: string | readonly string[]`, `size?`, `current?`, `value?`, `paused?`, `speed?`, `dir?: "rtl" | "ltr"`, `className?`
- `QuixToggle`: `type` = `"gradient-dot" | "arrow-swipe" | "label-pill" | "gold-rocker" | "power-gradient" | "carbon" | "sky"`; props: `type`, `color?`, `labels?: string | readonly string[]`, `size?`, `checked?`, `paused?`, `onChange?: (checked: boolean) => void`, `className?`
- `QuixLoader`: `type` = `"dot-grid-percent" | "multi-arc-percent" | "dot-sparkle"`; props: `type`, `size?`, `color?`, `speed?`, `value?`, `text?`, `paused?`, `className?`

Import from `@/components/vendor/quix-charts`:

- `QuixChart`: `type` = `"income-expense" | "spend-doughnut" | "market-pie" | "savings-ring" | "portfolio-donut"`; props: `type`, `color?`, `size?`, `speed?`, `paused?`, `data?: { title?, subtitle?, total?, totalLabel?, labels?, series?: { label?, color?, values: number[] }[], slices?: { label, value, color? }[], saved?, target?, prefix?, suffix?, ctaLabel?, remainingText?, centerPercent?, centerLabel?, sparkline? }`, `className?`

Installed `beui.dev` charts (read-only under `@/components/charts/*`; i18n helper moved to `@/lib/beui-i18n` for `LocaleProvider`):

- `LineChart` (`@/components/charts/line-chart`, also exports `LineChartPlot`, `LineChartTooltip`, `LineChartLegend`, `LineChartSeries`, `LineChartCurve`, `lineChartMessages`, `xyChartMessages`): required `series: XYSeries[]` (`{ id, name, color, values: (number | null)[] }`), `categories: string[]`; optional `variant?: "line" | "area"`, `curve?: "monotone" | "linear" | "step"`, `domain?: readonly [number, number]`, `activeId?`, `defaultActiveId?`, `onActiveChange?`, `hiddenSeries?`, `defaultHiddenSeries?`, `onHiddenSeriesChange?`, `formatValue?`, `formatTick?`, `label?`, `status?: "ready" | "loading"`, `loadingLabel?`, `labels?: Partial<LineChartMessages & XYChartMessages>` (`label`, `loading`, `loadingStatus`, `inspect`, plus `xyChart`: `noData`, `missing`, `dataCaption`, `category`, `total`, `series`, `seriesValue`, `totalValue`)
- `BarChart` (`@/components/charts/bar-chart`, also exports `BarChartPlot`, `BarChartTooltip`, `BarChartLegend`, `BarChartSeries`): required `series: XYSeries[]` (`{ id, name, color, values: (number | null)[] }`), `categories: string[]`; optional `layout?: "grouped" | "stacked"`, `orientation?: "vertical" | "horizontal"`, `sort?: "none" | "ascending" | "descending"`, `max?`, `formatValue?`, `formatTick?`, `label?`, `labels?: Partial<BarChartMessages & XYChartMessages>` (`label`, `inspect`, plus `xyChart` keys)
- `Sparkline` (`@/components/charts/sparkline`): required `data: (number | null)[]`, `label: string`; optional `labels?`, `variant?: "line" | "area"`, `curve?: "monotone" | "linear" | "step"`, `color?`, `height?`, `strokeWidth?`, `showDelta?`, `invertDelta?`, `interactive?`, `formatValue?`, `messages?: Partial<SparklineMessages & XYChartMessages>` (`inspect`, `sample`, `sampleValue`, `range`, `up`, `down`, plus `xyChart` keys)
- `StatusBar` (`@/components/charts/status-bar`, also exports `StatusBarPlot`, `StatusBarTooltip`, `StatusBarLegend`, `STATUS_BAR_STATUSES`): required `data: StatusBarDatum[]` (`{ id, label, status, description? }`); optional `statuses?: StatusBarStatus[]`, `label?`, `activeId?`, `defaultActiveId?`, `onActiveChange?`, `labels?: Partial<StatusBarMessages>` (`label`, `tableCaption`, `period`, `status`, `details`, `legend`, `inspect`, `empty`, `operational`, `degraded`, `outage`, `maintenance`, `unknown`)
- `VolumeProfile` (`@/components/charts/volume-profile`, also exports `VolumeProfilePlot`, `VolumeProfileTooltip`, `VolumeProfileSummary`): required `data: VolumeProfileBin[]` (`{ id, priceLow, priceHigh, volume }`); optional `label?`, `unit?`, `formatPrice?`, `formatVolume?`, `valueArea?: number | false`, `color?`, `pocColor?`, `activeId?`, `defaultActiveId?`, `onActiveChange?`, `labels?: Partial<VolumeProfileMessages>` (`label`, `unit`, `empty`, `inspect`, `caption`, `priceRange`, `volume`, `share`, `level`, `range`, `amount`, `shareOfTotal`, `poc`, `pocBadge`, `inside`, `outside`, `totalVolume`, `valueArea`, `shareOfVolume`)
```

## File: src/app/[locale]/layout.tsx
```typescript
import type { Metadata, Viewport } from "next";
import { Inter, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import { Navbar, type NavbarUser } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getCurrentUser } from "@/lib/auth";
import {
  getDictionary,
  getDirection,
  isValidLocale,
  locales,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";
import "../globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#09090b",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return {
      title: "NexusAI",
    };
  }

  const dict = getDictionary(locale);

  return {
    title: dict.appName,
    description: dict.statusSubtitle,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dir = getDirection(locale);
  const dict = getDictionary(locale);

  let navUser: NavbarUser | null = null;
  try {
    const currentUser = await getCurrentUser();
    if (currentUser) {
      navUser = {
        name: currentUser.name,
        role: currentUser.role === "ADMIN" ? "ADMIN" : "USER",
      };
    }
  } catch {
    navUser = null;
  }

  return (
    <html
      lang={locale}
      dir={dir}
      className={cn(vazirmatn.variable, inter.variable, "dark")}
    >
      <body className="min-h-dvh bg-canvas font-sans text-foreground antialiased">
        <Navbar locale={locale} dict={dict} user={navUser} />
        {children}
        <Footer locale={locale} dict={dict} />
        <Toaster theme="dark" dir={dir} position="bottom-center" />
      </body>
    </html>
  );
}
```

## File: AGENTS.md
```markdown
<!-- antislop:start -->
# STRICT EXECUTION PROTOCOL (NON-NEGOTIABLE)

You are acting STRICTLY as a Junior Execution Engineer. The System Architect has already made all architectural, design, and strategic decisions in `PLAN.md`.

## 1. ZERO IMPROVISATION
- Execute ONLY the single Task ID explicitly requested by the user.
- NEVER modify, refactor, or "improve" files outside the `Allowed Files` list of the current task.
- NEVER install packages that are not explicitly listed in the current task.
- NEVER proceed to the next task automatically. Finish one task, verify, report, and STOP.

## 2. STRICT ISOLATION FOR CUSTOM SKILLS ONLY (NATIVE SKILLS ALLOWED)
- **Native Antigravity Ecosystem Skills (ALWAYS ALLOWED):**
  All built-in/platform skills provided natively by the Antigravity ecosystem remain **fully enabled and unrestricted**.
- **Managed Custom Skills (LAYERED POLICY):**
  Applies ONLY to user-installed skills in `.agents/skills/` and `~/.agents/skills/`:
  1. **Always Active on UI Build Tasks:** `.agents/skills/antislop-ui/SKILL.md` AND `~/.agents/skills/modern-web-guidance` are **ENABLED by default** on all UI creation tasks (prevents AI-slop aesthetics and 2019 legacy code upfront).
  2. **Task-Gated Design References:** Only load the specific `.agents/skills/stageshow` reference file(s) listed in the current task (NEVER scan all `examples/` or read the global duplicate).
  3. **Section-End Audit Skills (Run ONLY during Audit tasks):** `.agents/skills/antislop-copywriting/SKILL.md`, `.agents/skills/antislop-layoutmobile/SKILL.md`, `.agents/skills/antislop-code/SKILL.md`, `.agents/skills/antislop-human/SKILL.md`, and `.agents/skills/antislop-pixel/SKILL.md` are loaded ONLY in dedicated Section Audit tasks (e.g., `TASK 1.4`) to avoid overloading context with ~190KB on every micro-task.

## 3. NO REINVENTING THE WHEEL & READ-ONLY VENDOR VAULT
- Treat `src/components/vendor/**` as **STRICTLY READ-ONLY** during all normal feature tasks.
- **Exception (Vendor Migration Tasks):** Whenever the Architect explicitly runs a dedicated vendor migration task (such as `TASK 1.1b` or future chart/gauge migrations), you may add/update files inside `src/components/vendor/**` and append their compact API entry to `VENDOR_INDEX.md`.
- In all other tasks, NEVER rewrite or read full implementations inside `src/components/vendor/**`; only consult `VENDOR_INDEX.md` and `import` directly.
- For pre-installed npm packages (e.g., `react-webgl-liquid-glass`, `recharts`), always check their `.d.ts` / `README.md` inside `node_modules/<pkg>/` before coding.

- **Execution Rules for Managed Custom Skills:**
  1. NEVER preload or read all Managed Custom Skills at once.
  2. ONLY load the exact Managed Custom Skill(s) explicitly listed under `ACTIVE SKILL` in the current `PLAN.md` task.
  3. Explicitly IGNORE all other Managed Custom Skills until a task marks them as `ACTIVE`.
  4. When `stageshow` is active, read ONLY `.agents/skills/stageshow` and ignore the duplicate in `~/.agents/skills/stageshow`.
## 3.1. NO REINVENTING THE WHEEL & READ-ONLY VENDOR VAULT
- Treat `src/components/vendor/**` as **STRICTLY READ-ONLY** (Exception: ONLY when the Architect explicitly authorizes a one-time vendor migration task such as `TASK 1.1b` may you create/edit files inside `src/components/vendor/**`).
- In all normal feature tasks, NEVER regenerate, rewrite, reformat, or read the full implementation of files inside `src/components/vendor/**`.
- Check `VENDOR_INDEX.md` first: if a matching component exists (progress, toggle, loader, etc.), simply `import` and use it directly.
- For pre-installed npm UI packages (e.g., `react-webgl-liquid-glass`), ALWAYS inspect its `.d.ts` / `README.md` inside `node_modules/<pkg>/` before using it so you never hallucinate props.
## 4. FAILURE CIRCUIT BREAKER
- After finishing code changes, run the exact `Verification` command in the task.
- If a build or type error persists after 2 fix attempts, STOP immediately.
- Dump the folder tree, exact terminal error, and the 1–2 relevant files into `DEBUG.md` and tell the user to send `DEBUG.md` to the Architect. Do NOT keep guessing.

## 5. REPORTING FORMAT
End every completed task with ONLY these 4 lines:
- **Task ID:** [ID]
- **Files Touched:** [list]
- **Verification:** [PASS / FAIL + command]
- **Ready for Git Commit:** YES / NO




## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.agents/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.agents/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.agents/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.agents/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.agents/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.agents/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.agents/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
```

## File: package.json
```json
{
  "dependencies": {
    "@base-ui/react": "^1.9.0",
    "@floating-ui/dom": "^1.8.0",
    "@hookform/resolvers": "^7.0.12",
    "@prisma/client": "^6.19.3",
    "approve": "^0.0.12",
    "approved": "^2.1.2",
    "bcryptjs": "^3.0.3",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cn": "^0.5.2",
    "html2canvas-pro": "^2.6.6",
    "jose": "^6.3.0",
    "lucide-react": "^1.88.0",
    "motion": "^15.0.2",
    "next": "^16.5.1",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-hook-form": "^7.93.0",
    "react-markdown": "^10.1.0",
    "react-webgl-liquid-glass": "^0.2.0",
    "recharts": "^3.11.3",
    "rehype-sanitize": "^6.0.0",
    "remark-gfm": "^4.0.1",
    "shadcn": "^4.24.1",
    "sonner": "^2.0.8",
    "tailwind-merge": "^3.7.3",
    "tw-animate-css": "^1.4.0",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.3.5",
    "@types/bcryptjs": "^2.4.6",
    "@types/node": "^26.6.11",
    "@types/react": "^19.3.3",
    "@types/react-dom": "^19.3.0",
    "postcss": "^8.5.34",
    "prisma": "^6.19.3",
    "tailwindcss": "^4.3.5",
    "typescript": "^7.0.2"
  },
  "scripts": {
    "dev": "next dev --webpack",
    "build": "prisma generate && node scripts/next-build.mjs",
    "start": "next start",
    "typecheck": "tsc --noEmit",
    "postinstall": "prisma generate"
  },
  "allowScripts": {
    "esbuild@0.28.2": true,
    "@prisma/engines@6.19.3": true,
    "prisma@6.19.3": true,
    "motion@15.0.2": true,
    "@floating-ui/dom@1.8.0": true,
    "html2canvas-pro@2.6.6": true
  }
}
```

## File: PLAN.md
```markdown
# PROJECT PLAN: Bilingual AI SaaS Platform (FA/EN — RTL/LTR)
Stack: Next.js (App Router) + TypeScript + Tailwind CSS v4 + Lucide Icons + react-webgl-liquid-glass

---

# MASTER TOOLING & DEPENDENCY POLICY (JUST-IN-TIME)
Do NOT install all packages upfront. Install ONLY the packages explicitly listed in the active task:
- **Phase 0 (Backbone):** `lucide-react`, `clsx`, `tailwind-merge`, `zod`, `sonner`
- **Phase 1 (Home):** Use already-installed `react-webgl-liquid-glass` + `.agents/skills/stageshow/kit/` references
- **Phase 2 (DB & Auth):** `prisma`, `@prisma/client`, `bcryptjs`, `@types/bcryptjs`, `jose`, `react-hook-form`, `@hookform/resolvers`
- **Phase 3–4 (Dashboards & Crypto Billing):** Native Node `crypto` for webhooks + `stageshow/kit/brands/` SVGs (optional: `recharts` if needed)
- **Phase 5 (Blog):** `react-markdown`, `remark-gfm`, `rehype-sanitize`
- **Phase 6 (Audit):** Run `.agents/skills/stageshow/scripts/class-clash.mjs` & `layout.mjs` (Python `antislop-pixel` optional)

# MASTER TOOLING & VENDOR POLICY
- **NPM Packages:** All dependencies (Next.js, Tailwind v4, Lucide, Zod, Sonner, Prisma, Auth, Recharts, Markdown, `react-webgl-liquid-glass`) are ALREADY installed. NEVER run `npm install`.
- **Build Command:** Always verify with `npm run typecheck` AND `npm run build` (uses `--webpack`).
- **Quix Vendor Vault:** Check `VENDOR_INDEX.md` before building any loader, toggle, or progress bar; import directly from `@/components/vendor/quix` (read-only).
---

---

## TASK 3.0b: Vendor Charts Integration — Quix Canvas Charts + BeUI Charts Index

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure TypeScript/component migration & indexing)
> - **DISABLED SKILLS:** ALL custom skills (`stageshow`, `modern-web-guidance`, `antislop*`)
> - **SKILL TRANSITION:** One-time vendor migration task authorized under `AGENTS.md` §3.

### Allowed Scope
- CREATE: `src/components/vendor/quix-charts-register.ts`, `src/components/vendor/quix-charts.tsx`
- REMOVE: `src/components/vendor/charts.tsx` (after migration)
- EDIT: `VENDOR_INDEX.md`, `src/app/globals.css` (ONLY if `beui` `theme.json` tokens conflict with dark `#09090b` canvas), and minimal import/directive fixes on installed `beui.dev` files ONLY if `tsc --noEmit` flags an error

### Exact Instructions
1. **Migrate `src/components/vendor/charts.tsx` (`<lp-chart>`):**
   - Create `src/components/vendor/quix-charts-register.ts` (`'use client'`) exporting idempotent `registerQuixCharts()` guarded by `if (typeof window === "undefined") return;`.
   - Deduplicate the 5x boilerplate into ONE `LPChart` class while preserving all 5 chart renderers verbatim: `income-expense`, `spend-doughnut`, `market-pie`, `savings-ring`, `portfolio-donut`.
   - Apply ONLY 3 surgical upgrades:
     a) Prepend `Vazirmatn, Inter, ` to Canvas `FONT`.
     b) Respect `prefers-reduced-motion: reduce` (render steady frame `t = 2.5` when reduced motion is preferred).
     c) Support an optional `data` JSON attribute so title, subtitle, total, labels, and slice/series values can be overridden cleanly per instance (falling back to original demo values if omitted).
   - Create `src/components/vendor/quix-charts.tsx` (`'use client'`) exporting typed `QuixChart` (`type`, `color?`, `size?`, `speed?`, `paused?`, `data?`, `className?`), registering in `useEffect` (SSR-safe).
   - Delete raw `src/components/vendor/charts.tsx`.
2. **Inspect & Verify Installed `beui.dev` Charts (READ-ONLY visuals):**
   - Locate where `shadcn` installed the 5 `beui.dev` chart components (`line-chart`, `bar-chart`, `sparkline`, `status-bar`, `volume-profile` and their sub-modules).
   - Do NOT redesign or rewrite them. Verify their exact TypeScript props (especially `series`/`data`, `labels`, `formatValue`, `className`) and check `globals.css` so dark mode tokens stay intact.
3. **Update `VENDOR_INDEX.md`:**
   - Append compact, exact API entries for `QuixChart` and all 5 `beui.dev` chart components (exact import path, exported symbol names, required data shapes, and `labels`/`formatValue` props) so Phases 3 & 4 NEVER read vendor source code again.

### Hard Rules
- NEVER run `npm install`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 3.1: Phase 3 Database Expansion — Telemetry, API Keys, Crypto Invoices & Seed

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure Prisma 6 schema, seed & backend query layer)
> - **DISABLED SKILLS:** ALL custom skills

### Allowed Scope
- EDIT: `prisma/schema.prisma`, `prisma/seed.mjs`
- CREATE: `src/lib/admin-metrics.ts`

### Exact Instructions
1. **Expand `prisma/schema.prisma` (Prisma 6 SQLite, keeping existing `User` fields intact):**
   - Add model `ApiKey`:
     * `id` (`String @id @default(cuid())`), `userId` (`String`), `user` (`User @relation(fields: [userId], references: [id], onDelete: Cascade)`), `name` (`String`), `keyPrefix` (`String`), `keyHash` (`String @unique`), `scope` (`String @default("INFERENCE")`), `isActive` (`Boolean @default(true)`), `lastUsedAt` (`DateTime?`), `createdAt` (`DateTime @default(now())`)
   - Add model `UsageLog`:
     * `id` (`String @id @default(cuid())`), `userId` (`String`), `user` (`User @relation(...)`), `endpoint` (`String`), `region` (`String`), `tokens` (`Int`), `latencyMs` (`Int`), `statusCode` (`Int`), `createdAt` (`DateTime @default(now())`)
   - Add model `CryptoInvoice`:
     * `id` (`String @id @default(cuid())`), `invoiceCode` (`String @unique`), `userId` (`String`), `user` (`User @relation(...)`), `plan` (`String`), `amountUsd` (`Int`), `asset` (`String` — `"USDT"` | `"USDC"`), `network` (`String` — `"TRC-20"` | `"ERC-20"`), `depositAddress` (`String`), `status` (`String @default("PENDING")` — `"PENDING"` | `"CONFIRMED"` | `"EXPIRED"`), `txHash` (`String?`), `confirmedAt` (`DateTime?`), `createdAt` (`DateTime @default(now())`)
   - Add model `SystemFlag`:
     * `key` (`String @id`), `enabled` (`Boolean @default(true)`), `updatedAt` (`DateTime @updatedAt`)
2. **Update `prisma/seed.mjs` (idempotent ESM):**
   - Preserve the 2 existing users (`admin@nexusai.dev`, `user@nexusai.dev`) and upsert 2 additional realistic sample team users so the Admin table has meaningful rows.
   - Seed realistic 14-day `UsageLog` records across endpoints (`/v1/audit`, `/v1/pipeline`, `/v1/embed`) and regions (`EU-Central`, `US-East`, `ME-Edge`, `AP-South`), 3–4 `CryptoInvoice` rows (`USDT`/`USDC`, confirmed & pending), 2 hashed `ApiKey` rows for `user@nexusai.dev`, and 2 `SystemFlag` toggles (`crypto_webhooks_enabled`, `edge_autoscaling`).
3. **Create `src/lib/admin-metrics.ts`:**
   - Pure server-side Prisma aggregation helpers returning typed data shaped cleanly for the Admin Dashboard (total users, MRR/crypto revenue, total tokens, 14-day volume series, latency distribution bins for `VolumeProfile`, 30-period uptime history for `StatusBar`, payment asset share for `QuixChart`, user list, and system flags).
4. **Sync DB:** Run `npx prisma generate`, `npx prisma db push`, and `node prisma/seed.mjs`.

### Hard Rules
- NEVER run `npm install`. NEVER store plaintext API keys in DB.

### Verification
- Run `node prisma/seed.mjs`, `npm run typecheck`, AND `npm run build`. All must PASS.

---

## TASK 3.2: Admin Backend — Server-Enforced RBAC API Routes

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure security & API layer)
> - **DISABLED SKILLS:** ALL custom skills

### Allowed Scope
- CREATE: `src/lib/validators/admin.ts`, `src/app/api/admin/overview/route.ts`, `src/app/api/admin/users/[id]/route.ts`, `src/app/api/admin/flags/route.ts`

### Exact Instructions
1. **Strict Server-Side Admin Guard:** Every handler MUST call `getCurrentUser()` and immediately return `401` if unauthenticated or `403` if `user.role !== "ADMIN"` (defense-in-depth independent of `src/proxy.ts`).
2. **`src/lib/validators/admin.ts`:** Strict `zod` schemas for:
   - `updateUserSchema`: optional `role` (`"USER" | "ADMIN"`), `plan` (`"STARTER" | "PRO" | "ENTERPRISE"`), `tokenQuota` (positive int bounded `10000`–`500000000`).
   - `toggleFlagSchema`: `key` (allowed enum: `"crypto_webhooks_enabled" | "edge_autoscaling"`), `enabled` (`boolean`).
3. **API Routes:**
   - `GET /api/admin/overview`: returns aggregated metrics from `src/lib/admin-metrics.ts`.
   - `PATCH /api/admin/users/[id]`: validates body, prevents an admin from demoting their own `role` (lockout guard), updates user safely, returns updated safe user fields (NEVER `passwordHash`).
   - `PATCH /api/admin/flags`: upserts the requested `SystemFlag` and returns updated flags.

### Hard Rules
- NEVER run `npm install`. NEVER expose `passwordHash`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 3.3: Bilingual Admin Dashboard UI (`/[locale]/admin`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-pixel`, global `stageshow`
> - **SKILL TRANSITION:** Entering Phase 3 UI. Consult `VENDOR_INDEX.md` ONLY — NEVER read vendor source files.

### Allowed Scope
- CREATE: `src/components/admin/admin-shell.tsx`, `src/components/admin/admin-charts.tsx`, `src/components/admin/users-table.tsx`, `src/components/admin/system-controls.tsx`, `src/app/[locale]/admin/page.tsx`
- EDIT: `src/lib/i18n.ts` (add natural Persian & English admin copy)

### Exact Instructions
1. **Server Page (`src/app/[locale]/admin/page.tsx`):**
   - Verify `getCurrentUser()` and `role === "ADMIN"` server-side (redirect to `/${locale}/dashboard` or `/${locale}/login` if unauthorized).
   - Fetch real aggregated metrics from `src/lib/admin-metrics.ts` and pass serialized props to Client panels.
2. **Chart Composition (`src/components/admin/admin-charts.tsx` — `'use client'`):**
   - Import directly from paths listed in `VENDOR_INDEX.md`:
     * `beui` **`BarChart`**: Daily token & request throughput across the last 14 days (passing localized `labels` and `formatValue`).
     * `beui` **`StatusBar`**: 30-slot infrastructure & crypto webhook uptime bar (with localized status labels).
     * `beui` **`VolumeProfile`**: Request density by latency bucket (ms) showing Point of Control & Value Area (passing localized `labels`).
     * `QuixChart` (`type="income-expense"` and `type="market-pie"`): Feed real DB revenue/settlement breakdown via `data` prop so zero demo strings ("New car fund", "Food", etc.) ever appear.
   - Wrap numeric chart SVGs cleanly so RTL (`/fa`) keeps axes readable while card headers, legends, and tooltips show natural Persian.
3. **Interactive Admin Controls (`system-controls.tsx` & `users-table.tsx`):**
   - In `system-controls.tsx`, use `QuixToggle` (`type="carbon"`, controlled via `checked` + `onChange`) wired to `PATCH /api/admin/flags` with optimistic UI + `sonner` toast feedback.
   - In `users-table.tsx`, render a responsive table (horizontally scrollable container with `min-w-0` so `375px` never overflows) allowing the admin to change a user's `plan` (`STARTER` / `PRO` / `ENTERPRISE`) or `role` via `PATCH /api/admin/users/[id]` with live toast confirmation and `router.refresh()`.

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`.
- Use `min-h-11` on interactive controls and `<span dir="ltr" className="inline-block tabular-nums">` for mixed technical tokens/emails in Persian.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 3.4: Phase 3 Admin Dashboard Anti-Slop, RTL/Bidi & Mobile Audit

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md`, `.agents/skills/antislop-copywriting/SKILL.md`, `.agents/skills/antislop-layoutmobile/SKILL.md`, `.agents/skills/antislop-code/SKILL.md`
> - **DISABLED SKILLS:** `stageshow`, `antislop-pixel`
> - **SKILL TRANSITION:** Start a FRESH chat. Automatically use **Mode 2 (AFTER)** — produce a prioritized numbered findings list for Admin Dashboard files ONLY, and wait for user approval before editing.

### Allowed Scope
- EDIT ONLY (after user approval): `src/components/admin/**`, `src/app/[locale]/admin/page.tsx`, `src/lib/i18n.ts`

### Audit Focus
- Verify zero hardcoded English demo strings leaked inside `beui` or `QuixChart` widgets on `/fa/admin`.
- Verify zero `375px` horizontal page overflow on `/fa/admin` and `/en/admin`.
- Verify natural Persian copy, clean Bidi isolation on emails/metrics/ms, and reduced-motion compliance.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 4.1: User Workspace APIs & Real HMAC-Signed Crypto Webhook Engine

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure backend, crypto security & Prisma transactions)
> - **DISABLED SKILLS:** ALL custom skills

### Allowed Scope
- CREATE: `src/lib/crypto-billing.ts`, `src/lib/validators/dashboard.ts`, `src/app/api/dashboard/overview/route.ts`, `src/app/api/dashboard/keys/route.ts`, `src/app/api/dashboard/keys/[id]/route.ts`, `src/app/api/billing/crypto/checkout/route.ts`, `src/app/api/webhooks/crypto/route.ts`, `src/app/api/billing/crypto/simulate/route.ts`
- EDIT: `.env` & `.env.example` (add `CRYPTO_WEBHOOK_SECRET="replace-with-webhook-hmac-secret"`)

### Exact Instructions
1. **API Keys Management (`/api/dashboard/keys` & `/api/dashboard/keys/[id]`):**
   - `GET`: returns current user's keys (`id`, `name`, `keyPrefix`, `scope`, `isActive`, `lastUsedAt`, `createdAt` — NEVER `keyHash`).
   - `POST`: validates `name` & `scope` via `zod`, generates 32 random bytes via Node `crypto.randomBytes`, formats `nx_live_<hex>`, stores ONLY `keyPrefix` (first 12 chars) and SHA-256 `keyHash`, and returns the plaintext key **ONCE** in the `201` JSON response.
   - `PATCH` / `DELETE` (`[id]`): strictly scoped to `where: { id, userId: currentUser.id }` (prevents IDOR across users) to toggle `isActive` or revoke a key.
2. **Crypto Checkout & HMAC Webhook (`src/lib/crypto-billing.ts`, `/api/billing/crypto/checkout`, `/api/webhooks/crypto`):**
   - `POST /api/billing/crypto/checkout`: creates a `PENDING` `CryptoInvoice` for `PRO` ($49 / 5M quota) or `ENTERPRISE` ($199 / 50M quota) in `USDT` (`TRC-20`) or `USDC` (`ERC-20`), returning invoice code, deposit address, and exact amount.
   - `POST /api/webhooks/crypto`:
     * Reads raw request text (`await req.text()`).
     * Verifies `x-nexus-signature` header using `crypto.createHmac("sha256", secret).update(rawBody).digest("hex")` compared with `crypto.timingSafeEqual` (returns `401` on mismatch).
     * Runs an **idempotent `prisma.$transaction`**: if invoice is already `CONFIRMED`, returns `200 { idempotent: true }` without double-crediting; otherwise marks invoice `CONFIRMED` with `txHash` + `confirmedAt` and upgrades user's `plan` and `tokenQuota`.
   - `POST /api/billing/crypto/simulate`: **STRICTLY gated** by `if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Forbidden" }, { status: 403 })`; requires authenticated owner of the invoice, internally signs a valid HMAC payload using `CRYPTO_WEBHOOK_SECRET`, and executes the exact same settlement logic so local E2E testing verifies real signature + transaction flow.
3. **`GET /api/dashboard/overview`:** Returns current user's quota, daily token series (for `beui` `LineChart`), KPI sparkline arrays (for `beui` `Sparkline`), endpoint distribution (for `QuixChart`), keys count, and recent invoices.

### Hard Rules
- NEVER run `npm install`. NEVER skip `userId` ownership checks (zero IDOR). NEVER skip `timingSafeEqual` on webhook verification.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 4.2: Bilingual User Dashboard & Scoped API Keys UI (`/[locale]/dashboard`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-pixel`, global `stageshow`
> - **SKILL TRANSITION:** Consult `VENDOR_INDEX.md` ONLY — NEVER read vendor source files.

### Allowed Scope
- CREATE: `src/components/dashboard/dashboard-shell.tsx`, `src/components/dashboard/usage-overview.tsx`, `src/components/dashboard/api-keys-panel.tsx`, `src/app/[locale]/dashboard/page.tsx`
- EDIT: `src/lib/i18n.ts` (add natural Persian & English user dashboard copy)

### Exact Instructions
1. **Server Page (`src/app/[locale]/dashboard/page.tsx`):** Verify `getCurrentUser()` server-side, load user's real usage, keys, and invoices directly from Prisma, and render `DashboardShell` (clean navigation tabs between Overview `/${locale}/dashboard` and Crypto Billing `/${locale}/dashboard/billing`).
2. **Usage Telemetry (`usage-overview.tsx` — `'use client'`):**
   - 3 KPI summary cards (Tokens Used, Avg Latency, Active Keys), each featuring a compact `beui` **`Sparkline`** (`VENDOR_INDEX.md`).
   - Primary consumption chart using `beui` **`LineChart`** with localized `labels` and `formatValue`.
   - Plan quota & endpoint breakdown side-by-side using `QuixProgress` (`type="half-arc"`, real percentage value) and `QuixChart` (`type="spend-doughnut"`, real endpoint share via `data` prop — zero hardcoded demo copy).
3. **Scoped API Keys Panel (`api-keys-panel.tsx` — `'use client'`):**
   - Create-key form (`name` + `scope`), calling `POST /api/dashboard/keys`, showing a one-time reveal banner with Copy button (key string strictly `dir="ltr"` + `font-mono` + `select-all`).
   - Key list with `QuixToggle` (`type="power-gradient"`, controlled `checked` + `onChange`) wired to `PATCH /api/dashboard/keys/[id]` to enable/disable keys, plus a Revoke button (`DELETE`) with `sonner` confirmation feedback.

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 4.3: Bilingual Crypto Billing & Plan Upgrade UI (`/[locale]/dashboard/billing`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-pixel`, global `stageshow`

### Allowed Scope
- CREATE: `src/components/dashboard/crypto-billing-panel.tsx`, `src/app/[locale]/dashboard/billing/page.tsx`
- EDIT: `src/lib/i18n.ts` (add natural Persian & English crypto checkout copy)

### Exact Instructions
1. **Server Page (`src/app/[locale]/dashboard/billing/page.tsx`):** Verify `getCurrentUser()`, fetch user's active plan, quota, and `CryptoInvoice` history, and pass to `CryptoBillingPanel` inside `DashboardShell`.
2. **Crypto Checkout Flow (`crypto-billing-panel.tsx` — `'use client'`):**
   - Plan cards (`PRO` $49 / `ENTERPRISE` $199) + asset/network selector (`USDT · TRC-20` / `USDC · ERC-20`) with crisp Tether/USDC SVGs (referencing `.agents/skills/stageshow/kit/brands/` SVGs with explicit `width`/`height`).
   - Creating an invoice calls `POST /api/billing/crypto/checkout`, opens the live settlement box showing:
     * Deposit address & invoice code (`dir="ltr"` + `font-mono` + Copy button).
     * `QuixProgress` (`type="step-segments"`, `dir={dir}`, localized steps: Invoice Created -> Awaiting Transfer -> Signature Verified -> Plan Active).
     * In non-production (`process.env.NODE_ENV !== "production"`), render a clearly labeled Dev Webhook Test action using `QuixToggle` (`type="arrow-swipe"`) that triggers `POST /api/billing/crypto/simulate` to test real HMAC webhook settlement and watch the plan & progress bar upgrade live!
   - Responsive Invoice History table (`invoiceCode`, `plan`, `amount`, `asset/network`, `status`, `date`) with zero horizontal overflow at `375px`.

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 4.4: Phase 4 User Dashboard & Billing Anti-Slop, RTL/Bidi & Mobile Audit

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md`, `.agents/skills/antislop-copywriting/SKILL.md`, `.agents/skills/antislop-layoutmobile/SKILL.md`, `.agents/skills/antislop-code/SKILL.md`
> - **DISABLED SKILLS:** `stageshow`, `antislop-pixel`
> - **SKILL TRANSITION:** Start a FRESH chat. Automatically use **Mode 2 (AFTER)** — output prioritized numbered findings list for Phase 4 files ONLY, and wait for user approval before editing.

### Allowed Scope
- EDIT ONLY (after user approval): `src/components/dashboard/**`, `src/app/[locale]/dashboard/**`, `src/lib/i18n.ts`

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.
```

## File: src/lib/i18n.ts
```typescript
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
      endpointsChartSubtitle: string;
      endpointsTotalLabel: string;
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
        endpointsChartSubtitle: "سهم هر مسیر",
        endpointsTotalLabel: "مجموع مصرف",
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
        revealTitle: "کلید جدید آماده است — همین حالا ذخیره کنید",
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
        endpointsChartSubtitle: "Share by route",
        endpointsTotalLabel: "Total logged",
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
        revealTitle: "Key Created — Copy Now",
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
```

## File: next-env.d.ts
```typescript
/// <reference types="next" />
/// <reference types="next/image-types/global" />
import "./.next/types/routes.d.ts";
import "./.next/types/root-params.d.ts";

// NOTE: This file should not be edited
// see https://nextjs.org/docs/app/api-reference/config/typescript for more information.
```
