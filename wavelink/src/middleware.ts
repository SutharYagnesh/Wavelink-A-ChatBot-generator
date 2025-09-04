import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthSession } from "./auth/utils";

const publicRoutes = ["/", "/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authSession = await getAuthSession();

  const isAuthenticated = authSession?.user && authSession?.session;

  const isPublicRoute = publicRoutes.includes(pathname);

  if (!isPublicRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (isPublicRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  runtime: "nodejs",
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files (images, etc.)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};
