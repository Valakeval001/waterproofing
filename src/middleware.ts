import { NextResponse, type NextRequest } from "next/server";
import { hasRole, SESSION_COOKIE, verifySession, type Role } from "@/lib/auth/token";

/**
 * First gate for /admin: rejects requests without a valid, unexpired signed session.
 * Pages and server actions additionally call requireRole() which re-checks the DB
 * (active user, token version, role).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  const secret = process.env.AUTH_SECRET;
  const session = secret ? await verifySession(request.cookies.get(SESSION_COOKIE)?.value, new TextEncoder().encode(secret)) : null;

  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = pathname !== "/admin" ? `?next=${encodeURIComponent(pathname)}` : "";
    const res = NextResponse.redirect(url);
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }

  // Route-level role gates (pages and actions re-check against the DB as well).
  const required = ROUTE_ROLES.find(([prefix]) => pathname.startsWith(prefix))?.[1];
  if (required && !hasRole(session.role, required)) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "?denied=1";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

const ROUTE_ROLES: [string, Role][] = [
  ["/admin/users", "OWNER"],
  ["/admin/enquiries", "ADMIN"],
  ["/admin/content", "ADMIN"],
  ["/admin/seo", "ADMIN"],
];

export const config = {
  matcher: ["/admin/:path*"],
};
