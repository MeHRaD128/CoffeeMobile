import { NextResponse } from "next/server";

export function middleware(request) {
  const token = request.cookies.get("access_token")?.value;
  const role = request.cookies.get("user_role")?.value;

  const { pathname } = request.nextUrl;

  const isStoreRoute =
    pathname.startsWith("/store") || pathname.startsWith("/shop");

  const isAdminRoute = pathname.startsWith("/admin");

  // ---------------------------------
  // Store / Shop
  // ---------------------------------

  if (isStoreRoute) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }
  }

  // ---------------------------------
  // Admin
  // ---------------------------------

  if (isAdminRoute) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }

    if (
      role !== "SUPER_ADMIN" &&
      role !== "CENTRAL_MANAGER" &&
      role !== "FINANCE"
    ) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/store/:path*", "/shop/:path*", "/admin/:path*"],
};
