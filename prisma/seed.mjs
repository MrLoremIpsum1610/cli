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
];

async function main() {
  for (const account of SEED_ACCOUNTS) {
    const passwordHash = await bcrypt.hash(account.password, 12);

    await prisma.user.upsert({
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
  }

  console.log(`Seeded ${SEED_ACCOUNTS.length} accounts successfully.`);
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
