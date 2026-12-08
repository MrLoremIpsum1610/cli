import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email is too long")
  .pipe(z.email("Valid email is required"));

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters"),
  email: emailField,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/** Extract normalized field error lists from a Zod v4 validation error. */
export function getValidationFieldErrors(
  error: z.ZodError
): Record<string, string[] | undefined> {
  return z.flattenError(error).fieldErrors;
}

/** Parse and validate a JSON request body against a Zod schema. */
export async function parseAuthBody<T>(
  request: Request,
  schema: z.ZodType<T>
): Promise<
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    }
> {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return { ok: false, error: "Invalid JSON payload" };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Validation failed",
      fieldErrors: getValidationFieldErrors(parsed.error),
    };
  }

  return { ok: true, data: parsed.data };
}
