import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { cache } from "react";
import { prisma } from "@/lib/db";
import {
  attachSessionCookie,
  clearSessionCookie,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
  type SessionRole,
} from "@/lib/session";

export {
  attachSessionCookie,
  clearSessionCookie,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
  type SessionRole,
};

const BCRYPT_COST = 12;

export const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  plan: true,
  tokenQuota: true,
  tokensUsed: true,
  createdAt: true,
  updatedAt: true,
} as const;

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: string;
  plan: string;
  tokenQuota: number;
  tokensUsed: number;
  createdAt: Date;
  updatedAt: Date;
}

/** Hash a plaintext password using bcryptjs with cost factor 12. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

/** Compare a plaintext password against a stored bcrypt hash in constant time. */
export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

/** Read and verify the active session cookie and load non-sensitive user fields. */
export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const session = await verifySessionToken(token);
  if (!session) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.sub },
    select: SAFE_USER_SELECT,
  });
});

/** Issue a fresh JWT cookie for an authenticated SafeUser and return JSON response. */
export async function createSessionResponse(
  user: SafeUser,
  status = 200
): Promise<NextResponse> {
  const role: SessionRole = user.role === "ADMIN" ? "ADMIN" : "USER";
  const token = await signSessionToken({
    sub: user.id,
    email: user.email,
    role,
    name: user.name,
  });

  const response = NextResponse.json({ user }, { status });
  attachSessionCookie(response, token);
  return response;
}
