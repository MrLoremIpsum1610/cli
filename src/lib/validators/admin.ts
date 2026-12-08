import { z } from "zod";
export { parseAuthBody as parseAdminBody } from "@/lib/validators/auth";

export const ADMIN_ROLES = ["USER", "ADMIN"] as const;
export const ADMIN_PLANS = ["STARTER", "PRO", "ENTERPRISE"] as const;
export const SYSTEM_FLAG_KEYS = [
  "crypto_webhooks_enabled",
  "edge_autoscaling",
] as const;

export const MIN_TOKEN_QUOTA = 10_000;
export const MAX_TOKEN_QUOTA = 500_000_000;

export const updateUserSchema = z
  .object({
    role: z.enum(ADMIN_ROLES).optional(),
    plan: z.enum(ADMIN_PLANS).optional(),
    tokenQuota: z
      .number()
      .int("Token quota must be an integer")
      .min(MIN_TOKEN_QUOTA, `Minimum token quota is ${MIN_TOKEN_QUOTA}`)
      .max(MAX_TOKEN_QUOTA, `Maximum token quota is ${MAX_TOKEN_QUOTA}`)
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.role !== undefined ||
      data.plan !== undefined ||
      data.tokenQuota !== undefined,
    {
      message: "At least one field (role, plan, or tokenQuota) is required",
    }
  );

export const toggleFlagSchema = z
  .object({
    key: z.enum(SYSTEM_FLAG_KEYS),
    enabled: z.boolean(),
  })
  .strict();

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ToggleFlagInput = z.infer<typeof toggleFlagSchema>;
