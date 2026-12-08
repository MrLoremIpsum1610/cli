import { jwtVerify, SignJWT } from "jose";
import type { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "nexus_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type SessionRole = "USER" | "ADMIN";

export interface SessionPayload {
  sub: string;
  email: string;
  role: SessionRole;
  name: string;
}

const DEV_FALLBACK_SECRET = "nexusai-dev-only-jwt-secret-change-me";
let hasWarnedMissingSecret = false;

function getJwtSecretKey(): Uint8Array {
  const configuredSecret = process.env.JWT_SECRET?.trim();

  if (configuredSecret) {
    return new TextEncoder().encode(configuredSecret);
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable is required in production.");
  }

  if (!hasWarnedMissingSecret) {
    hasWarnedMissingSecret = true;
    console.warn(
      "[auth] JWT_SECRET is not set; using insecure development fallback secret."
    );
  }

  return new TextEncoder().encode(DEV_FALLBACK_SECRET);
}

function isSessionRole(value: unknown): value is SessionRole {
  return value === "USER" || value === "ADMIN";
}

/** Sign a stateless HS256 JWT valid for 7 days for an authenticated user. */
export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretKey());
}

/** Verify a session JWT and return sanitized claims, or null when invalid. */
export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      !payload.sub ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      !isSessionRole(payload.role)
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

/** Build strict cookie options for the session token cookie. */
export function getSessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/** Attach a signed JWT cookie onto a NextResponse. */
export function attachSessionCookie(
  response: NextResponse,
  token: string
): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
}

/** Expire and clear the session cookie on a NextResponse. */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", getSessionCookieOptions(0));
}
