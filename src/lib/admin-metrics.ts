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
