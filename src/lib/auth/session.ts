import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { env, requireAuthSecret } from "@/lib/env";
import { hasRole, SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySession, type Role } from "./token";

export interface AdminSessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export async function createSession(user: { id: string; role: Role; tokenVersion: number }) {
  const token = await signSession({ sub: user.id, role: user.role, tv: user.tokenVersion }, requireAuthSecret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * Returns the signed-in admin, re-validated against the database on every request
 * (deactivated users and bumped token versions are rejected immediately).
 */
export const getCurrentAdmin = cache(async (): Promise<AdminSessionUser | null> => {
  if (!db || !env.AUTH_SECRET) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const payload = await verifySession(token, requireAuthSecret());
  if (!payload) return null;
  const user = await db.adminUser.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, role: true, isActive: true, tokenVersion: true },
  });
  if (!user || !user.isActive || user.tokenVersion !== payload.tv) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
});

/** Use at the top of every admin page and server action. */
export async function requireRole(role: Role = "EDITOR"): Promise<AdminSessionUser> {
  const user = await getCurrentAdmin();
  if (!user) redirect("/admin/login");
  if (!hasRole(user.role, role)) redirect("/admin?denied=1");
  return user;
}

export { hasRole };
