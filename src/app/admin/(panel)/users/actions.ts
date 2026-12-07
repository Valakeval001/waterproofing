"use server";

import { Role } from "@prisma/client";
import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { handleDbError } from "@/lib/admin/helpers";
import { hashPassword, passwordSchema } from "@/lib/auth/password";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";
import { formObject } from "@/lib/validation/admin";

const createSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  role: z.enum(Role),
  password: passwordSchema,
});

export async function createUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const owner = await requireRole("OWNER");
  const parsed = createSchema.safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const { password, ...data } = parsed.data;
  try {
    await requireDb().adminUser.create({ data: { ...data, passwordHash: await hashPassword(password) } });
  } catch (error) {
    return handleDbError(error, "user create");
  }
  logger.info("admin:user created", { by: owner.id, email: data.email, role: data.role });
  return ok(`User ${data.email} created. Share the temporary password securely and ask them to change it.`);
}

const updateSchema = z.object({
  id: z.cuid(),
  role: z.enum(Role),
  isActive: z
    .string()
    .optional()
    .transform((v) => v === "on"),
});

export async function updateUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const owner = await requireRole("OWNER");
  const parsed = updateSchema.safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const { id, role, isActive } = parsed.data;
  if (id === owner.id && (role !== "OWNER" || !isActive)) return fail("You can't demote or deactivate your own account.");

  const db = requireDb();
  if (role !== "OWNER" || !isActive) {
    const remainingOwners = await db.adminUser.count({ where: { role: "OWNER", isActive: true, id: { not: id } } });
    if (remainingOwners === 0) return fail("At least one active owner is required.");
  }
  // Bump tokenVersion so role/status changes take effect on existing sessions immediately.
  await db.adminUser.update({ where: { id }, data: { role, isActive, tokenVersion: { increment: 1 } } });
  logger.info("admin:user updated", { by: owner.id, userId: id, role, isActive });
  return ok("User updated.");
}

export async function resetUserPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const owner = await requireRole("OWNER");
  const parsed = z.object({ id: z.cuid(), password: passwordSchema }).safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  await requireDb().adminUser.update({
    where: { id: parsed.data.id },
    data: { passwordHash: await hashPassword(parsed.data.password), tokenVersion: { increment: 1 }, failedLoginCount: 0, lockedUntil: null },
  });
  logger.info("admin:user password reset", { by: owner.id, userId: parsed.data.id });
  return ok("Password reset. The user has been signed out everywhere.");
}
