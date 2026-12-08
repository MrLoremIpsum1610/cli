import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  CRYPTO_PLAN_CONFIG,
  generateInvoiceCode,
  getAssetDepositDetails,
  serializeCryptoInvoice,
} from "@/lib/crypto-billing";
import { prisma } from "@/lib/db";
import {
  cryptoCheckoutSchema,
  parseDashboardBody,
} from "@/lib/validators/dashboard";

export async function POST(request: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await parseDashboardBody(request, cryptoCheckoutSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const { plan, asset } = parsed.data;
  const { amountUsd } = CRYPTO_PLAN_CONFIG[plan];
  const { network, depositAddress } = getAssetDepositDetails(asset);

  const invoice = await prisma.cryptoInvoice.create({
    data: {
      invoiceCode: generateInvoiceCode(),
      userId: currentUser.id,
      plan,
      amountUsd,
      asset,
      network,
      depositAddress,
      status: "PENDING",
    },
  });

  return NextResponse.json(
    { invoice: serializeCryptoInvoice(invoice) },
    { status: 201 }
  );
}
