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
