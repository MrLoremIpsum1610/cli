import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  generateSimulatedTxHash,
  settleCryptoInvoice,
  signCryptoWebhookPayload,
  verifyCryptoWebhookSignature,
} from "@/lib/crypto-billing";
import { prisma } from "@/lib/db";
import {
  cryptoWebhookPayloadSchema,
  parseDashboardBody,
  simulateCryptoWebhookSchema,
} from "@/lib/validators/dashboard";

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await parseDashboardBody(request, simulateCryptoWebhookSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const invoice = await prisma.cryptoInvoice.findFirst({
    where: {
      userId: currentUser.id,
      ...(parsed.data.invoiceId
        ? { id: parsed.data.invoiceId }
        : { invoiceCode: parsed.data.invoiceCode }),
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const webhookPayload = cryptoWebhookPayloadSchema.parse({
    event: "invoice.confirmed",
    invoiceCode: invoice.invoiceCode,
    txHash: invoice.txHash ?? generateSimulatedTxHash(),
    amountUsd: invoice.amountUsd,
    asset: invoice.asset === "USDC" ? "USDC" : "USDT",
  });

  const rawBody = JSON.stringify(webhookPayload);
  const signature = signCryptoWebhookPayload(rawBody);
  const signatureVerified = verifyCryptoWebhookSignature(rawBody, signature);

  if (!signatureVerified) {
    return NextResponse.json(
      { error: "Failed to verify simulated webhook signature" },
      { status: 500 }
    );
  }

  const result = await settleCryptoInvoice({
    invoiceCode: webhookPayload.invoiceCode,
    txHash: webhookPayload.txHash,
    amountUsd: webhookPayload.amountUsd,
    asset: webhookPayload.asset,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      simulated: true,
      signatureVerified: true,
      idempotent: result.idempotent,
      txHash: webhookPayload.txHash,
      invoice: result.invoice,
      ...(result.idempotent ? {} : { user: result.user }),
    },
    { status: 200 }
  );
}
