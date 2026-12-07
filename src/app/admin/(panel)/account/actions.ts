"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { hashPassword, passwordSchema, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";
import { formObject } from "@/lib/validation/admin";

const schema = z
  .object({ current: z.string().min(1, "Enter your current password"), password: passwordSchema, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { message: "Passwords do not match", path: ["confirm"] });

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireRole("EDITOR");
  const parsed = schema.safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const db = requireDb();
  const user = await db.adminUser.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await verifyPassword(parsed.data.current, user.passwordHash))) return fail("Current password is incorrect.");

  const updated = await db.adminUser.update({
    where: { id: me.id },
    data: { passwordHash: await hashPassword(parsed.data.password), tokenVersion: { increment: 1 } },
  });
  await createSession(updated); // keep this browser signed in, revoke all others
  logger.info("admin:password changed", { userId: me.id });
  return ok("Password changed. Other sessions have been signed out.");
}

export async function signOutEverywhere() {
  const me = await requireRole("EDITOR");
  await requireDb().adminUser.update({ where: { id: me.id }, data: { tokenVersion: { increment: 1 } } });
  await destroySession();
  redirect("/admin/login");
}
