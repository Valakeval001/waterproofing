"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { burnPasswordCheck, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, getCurrentAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { features } from "@/lib/env";
import { logger } from "@/lib/logger";
import { clientIpFromHeaders, loginLimiter } from "@/lib/rate-limit";

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
  next: z.string().optional(),
});

export interface LoginState {
  error?: string;
}

/** Only allow same-site relative admin redirects. */
function safeNext(next?: string) {
  return next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!features.auth || !db) return { error: "Admin login is not configured (DATABASE_URL / AUTH_SECRET)." };

  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  const generic = { error: "Incorrect email or password." };
  if (!parsed.success) return generic;
  const { email, password, next } = parsed.data;

  const ip = clientIpFromHeaders(await headers());
  if (!loginLimiter.check(`ip:${ip}`)) return { error: "Too many attempts. Please wait 15 minutes and try again." };

  const user = await db.adminUser.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    await burnPasswordCheck(password);
    logger.warn("auth:login failed (unknown or inactive user)");
    return generic;
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return { error: "This account is temporarily locked after repeated failed attempts. Try again later." };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    const failed = user.failedLoginCount + 1;
    await db.adminUser.update({
      where: { id: user.id },
      data: {
        failedLoginCount: failed >= MAX_FAILED ? 0 : failed,
        lockedUntil: failed >= MAX_FAILED ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
      },
    });
    logger.warn("auth:login failed (bad password)", { userId: user.id, failed });
    return generic;
  }

  await db.adminUser.update({ where: { id: user.id }, data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() } });
  await createSession(user);
  loginLimiter.reset(`ip:${ip}`);
  logger.info("auth:login", { userId: user.id });
  redirect(safeNext(next));
}

export async function logoutAction() {
  const user = await getCurrentAdmin();
  if (user) logger.info("auth:logout", { userId: user.id });
  await destroySession();
  redirect("/admin/login");
}
