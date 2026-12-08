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
