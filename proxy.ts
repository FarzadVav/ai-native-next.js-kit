import { getSessionCookie } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

import { createLogger } from "@/services/logging/logging";

export async function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const meta = {
    method: request.method,
    path: request.nextUrl.pathname,
  };

  if (!sessionCookie) {
    createLogger("proxy", "anonymous").warn("Unauthenticated request redirected", meta);
    return NextResponse.redirect(new URL("/", request.url));
  }

  createLogger("proxy", "authenticated").debug("Protected route access allowed", meta);
  return NextResponse.next();
}

export const config = {
  matcher: ["/user/:path*", "/admin/:path*"],
};
