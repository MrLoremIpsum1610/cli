import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionResponse,
  SAFE_USER_SELECT,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { loginSchema, parseAuthBody } from "@/lib/validators/auth";

// Precomputed cost-12 bcrypt hash to equalize timing when the account does not exist.
const DUMMY_BCRYPT_HASH =
  "$2b$12$vMi0b47AwEyfacHOwcvAHuRqEWLca.myfovWg77rdFGzLg/aWhoY2";

export async function POST(request: NextRequest) {
  const parsed = await parseAuthBody(request, loginSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  const account = await prisma.user.findUnique({
    where: { email },
    select: {
      ...SAFE_USER_SELECT,
      passwordHash: true,
    },
  });

  const passwordMatches = await verifyPassword(
    password,
    account?.passwordHash ?? DUMMY_BCRYPT_HASH
  );

  if (!account || !passwordMatches) {
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  }

  const { passwordHash: _omitted, ...safeUser } = account;
  void _omitted;

  return createSessionResponse(safeUser, 200);
}
