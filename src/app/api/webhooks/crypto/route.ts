import { NextResponse, type NextRequest } from "next/server";
import {
  settleCryptoInvoice,
  verifyCryptoWebhookSignature,
} from "@/lib/crypto-billing";
import {
  cryptoWebhookPayloadSchema,
  getValidationFieldErrors,
} from "@/lib/validators/dashboard";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-nexus-signature");

  if (!verifyCryptoWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 401 }
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  // Validate using already-read rawBody without calling request.json() after text() consumption.
  const validated = cryptoWebhookPayloadSchema.safeParse(parsedJson);
  if (!validated.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: getValidationFieldErrors(validated.error),
      },
      { status: 400 }
    );
  }

  const result = await settleCryptoInvoice({
    invoiceCode: validated.data.invoiceCode,
    txHash: validated.data.txHash,
    amountUsd: validated.data.amountUsd,
    asset: validated.data.asset,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  if (result.idempotent) {
    return NextResponse.json(
      {
        ok: true,
        idempotent: true,
        invoice: result.invoice,
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      idempotent: false,
      invoice: result.invoice,
      user: result.user,
    },
    { status: 200 }
  );
}
