import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { SAFE_USER_SELECT, type SafeUser } from "@/lib/auth";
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

export interface UserWorkspaceBundle {
  overview: UserDashboardOverview;
  keys: SafeApiKeyRecord[];
  invoices: SerializedCryptoInvoice[];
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

function buildUserDashboardOverview(input: {
  user: Pick<
    SafeUser,
    "id" | "email" | "name" | "role" | "plan" | "tokenQuota" | "tokensUsed"
  >;
  todayStart: Date;
  logsRaw: {
    endpoint: string;
    tokens: number;
    latencyMs: number;
    createdAt: Date;
  }[];
  activeApiKeys: number;
  totalApiKeys: number;
  recentInvoices: SerializedCryptoInvoice[];
}): UserDashboardOverview {
  const {
    user,
    todayStart,
    logsRaw,
    activeApiKeys,
    totalApiKeys,
    recentInvoices,
  } = input;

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
    recentInvoices,
  };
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

  return buildUserDashboardOverview({
    user,
    todayStart,
    logsRaw,
    activeApiKeys,
    totalApiKeys,
    recentInvoices: invoicesRaw.map(serializeCryptoInvoice),
  });
}

/** Load overview metrics, API keys, and crypto invoices for a SafeUser in one 3-query round-trip. */
export async function getUserWorkspaceBundle(
  user: SafeUser
): Promise<UserWorkspaceBundle> {
  const now = new Date();
  const todayStart = startOfUtcDay(now);
  const windowStart = new Date(todayStart.getTime() - (WINDOW_DAYS - 1) * DAY_MS);

  const [logsRaw, keysRaw, invoicesRaw] = await Promise.all([
    prisma.usageLog.findMany({
      where: {
        userId: user.id,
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
    prisma.apiKey.findMany({
      where: { userId: user.id },
      select: SAFE_API_KEY_SELECT,
      orderBy: { createdAt: "desc" },
    }),
    prisma.cryptoInvoice.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  const keys = keysRaw.map(serializeApiKey);
  const invoices = invoicesRaw.map(serializeCryptoInvoice);
  const activeApiKeys = keys.filter((key) => key.isActive).length;
  const totalApiKeys = keys.length;

  return {
    overview: buildUserDashboardOverview({
      user,
      todayStart,
      logsRaw,
      activeApiKeys,
      totalApiKeys,
      recentInvoices: invoices.slice(0, 15),
    }),
    keys,
    invoices,
  };
}
