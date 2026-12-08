import { z } from "zod";
export {
  getValidationFieldErrors,
  parseAuthBody as parseDashboardBody,
} from "@/lib/validators/auth";

export const API_KEY_SCOPES = ["INFERENCE", "AUDIT", "READ_ONLY"] as const;
export const BILLABLE_PLANS = ["PRO", "ENTERPRISE"] as const;
export const CRYPTO_ASSETS = ["USDT", "USDC"] as const;
export const CRYPTO_NETWORKS = ["TRC-20", "ERC-20"] as const;

export const createApiKeySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Key name must be at least 2 characters")
      .max(60, "Key name must be at most 60 characters"),
    scope: z.enum(API_KEY_SCOPES).default("INFERENCE"),
  })
  .strict();

export const updateApiKeySchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export const cryptoCheckoutSchema = z
  .object({
    plan: z.enum(BILLABLE_PLANS),
    asset: z.enum(CRYPTO_ASSETS),
    network: z.enum(CRYPTO_NETWORKS).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.network) return;
    const expectedNetwork = data.asset === "USDT" ? "TRC-20" : "ERC-20";
    if (data.network !== expectedNetwork) {
      ctx.addIssue({
        code: "custom",
        path: ["network"],
        message: `${data.asset} requires ${expectedNetwork} network`,
      });
    }
  });

export const cryptoWebhookPayloadSchema = z
  .object({
    event: z.enum(["invoice.confirmed", "invoice.settled"]).default("invoice.confirmed"),
    invoiceCode: z.string().trim().min(3, "Invalid invoice code").max(64),
    txHash: z
      .string()
      .trim()
      .regex(/^(0x)?[a-fA-F0-9]{16,128}$/, "Invalid transaction hash"),
    amountUsd: z.number().int().positive().optional(),
    asset: z.enum(CRYPTO_ASSETS).optional(),
  })
  .strict();

export const simulateCryptoWebhookSchema = z
  .object({
    invoiceId: z.string().trim().min(1).max(64).optional(),
    invoiceCode: z.string().trim().min(3).max(64).optional(),
  })
  .strict()
  .refine(
    (data) => Boolean(data.invoiceId || data.invoiceCode),
    { message: "Either invoiceId or invoiceCode is required" }
  );

export type ApiKeyScope = (typeof API_KEY_SCOPES)[number];
export type BillablePlan = (typeof BILLABLE_PLANS)[number];
export type CryptoAsset = (typeof CRYPTO_ASSETS)[number];
export type CryptoNetwork = (typeof CRYPTO_NETWORKS)[number];
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type UpdateApiKeyInput = z.infer<typeof updateApiKeySchema>;
export type CryptoCheckoutInput = z.infer<typeof cryptoCheckoutSchema>;
export type CryptoWebhookPayload = z.infer<typeof cryptoWebhookPayloadSchema>;
export type SimulateCryptoWebhookInput = z.infer<typeof simulateCryptoWebhookSchema>;
