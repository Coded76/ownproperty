import "server-only";

import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@/lib/server/database";

export const AUTH_COOKIE_NAME = "estatehub_auth";
export const AUTH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

interface AuthTokenPayload {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

function normalizeEnvValue(value?: string) {
  if (!value) {
    return value;
  }

  const trimmed = value.trim();

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }

  return trimmed;
}

function getJwtSecret() {
  return normalizeEnvValue(process.env.JWT_SECRET) ?? "dev-only-change-me";
}

export function signAuthToken(payload: Omit<AuthTokenPayload, "iat" | "exp">) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: AUTH_TOKEN_TTL_SECONDS,
  });
}

export function readAuthUserFromRequest(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthTokenPayload;

    if (!decoded.userId || !decoded.email || !decoded.role) {
      return null;
    }

    return {
      userId: decoded.userId,
      email: decoded.email,
      fullName: decoded.fullName,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

export function requireAdminFromRequest(request: NextRequest) {
  const user = readAuthUserFromRequest(request);

  if (!user) {
    return {
      error: NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 }),
      user: null,
    } as const;
  }

  if (user.role !== "admin") {
    return {
      error: NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 }),
      user: null,
    } as const;
  }

  return {
    error: null,
    user,
  } as const;
}
