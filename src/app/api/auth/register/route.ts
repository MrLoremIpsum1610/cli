import { Prisma } from "@prisma/client";
import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionResponse,
  hashPassword,
  SAFE_USER_SELECT,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseAuthBody, registerSchema } from "@/lib/validators/auth";

export async function POST(request: NextRequest) {
  const parsed = await parseAuthBody(request, registerSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        // Always enforce lowest privilege on public registration regardless of client input.
        role: "USER",
      },
      select: SAFE_USER_SELECT,
    });

    return await createSessionResponse(user, 201);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    throw error;
  }
}
