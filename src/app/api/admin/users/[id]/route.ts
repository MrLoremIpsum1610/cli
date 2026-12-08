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
