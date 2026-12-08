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
