import { NextResponse, type NextRequest } from "next/server";

import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const loggedIn = Boolean(getSessionCookie(request));

  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (loggedIn && isAuthPage) return NextResponse.redirect(new URL("/", request.url));

  if (!loggedIn && !isAuthPage) {
    const loginUrl = new URL("/login", request.url);

    loginUrl.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/saved/:path*", "/history/:path*", "/profile/:path*", "/words/:path*", "/admin/:path*"],
};
