import { NextResponse, NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token =
    req.cookies.get("token")?.value ||
    req.cookies.get("accessToken")?.value ||
    req.cookies.get("authToken")?.value;

  const path = req.nextUrl.pathname;
  const isDashboard = path.startsWith("/dashboard");
  const isAuthPage = path.startsWith("/login") || path.startsWith("/signup");

  // Unauthenticated trying to access protected
  if (!token && isDashboard) {
    const redirectUrl = new URL("/login", req.url);
    redirectUrl.searchParams.set("redirect", path);
    return NextResponse.redirect(redirectUrl);
  }

  // Authenticated visiting public auth pages
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};

