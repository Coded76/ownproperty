import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "estatehub_auth";
const LOGIN_URL = "/auth/login";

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
  const secret = normalizeEnvValue(process.env.JWT_SECRET) ?? "dev-only-change-me";
  return new TextEncoder().encode(secret);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only guard /admin routes
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    const loginUrl = new URL(LOGIN_URL, request.url);
    loginUrl.searchParams.set("unauthorized", "1");
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());

    if (payload.role !== "admin") {
      const loginUrl = new URL(LOGIN_URL, request.url);
      loginUrl.searchParams.set("unauthorized", "1");
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  } catch {
    // Token invalid or expired
    const loginUrl = new URL(LOGIN_URL, request.url);
    loginUrl.searchParams.set("unauthorized", "1");
    const response = NextResponse.redirect(loginUrl);
    // Clear the bad cookie
    response.cookies.delete(AUTH_COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
