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
