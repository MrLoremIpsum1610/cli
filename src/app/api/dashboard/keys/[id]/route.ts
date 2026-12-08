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
