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
