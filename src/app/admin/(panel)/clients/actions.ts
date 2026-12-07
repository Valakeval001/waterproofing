"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { handleDbError, revalidateSite } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";
import { clientFormSchema, formObject } from "@/lib/validation/admin";

export async function saveClient(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("EDITOR");
  const parsed = clientFormSchema.safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const { id, ...data } = parsed.data;
  const db = requireDb();

  let savedId: string;
  try {
    savedId = id ? (await db.client.update({ where: { id }, data })).id : (await db.client.create({ data })).id;
  } catch (error) {
    return handleDbError(error, "client save");
  }
  logger.info("admin:client saved", { userId: user.id, clientId: savedId });
  revalidateSite();
  if (!id) redirect(`/admin/clients/${savedId}?created=1`);
  return ok("Client saved.");
}

export async function deleteClient(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("ADMIN");
  const id = z.cuid().safeParse(formData.get("id"));
  if (!id.success) return fail("Invalid client.");
  try {
    // Projects keep existing; their client link is cleared (onDelete: SetNull).
    await requireDb().client.delete({ where: { id: id.data } });
  } catch (error) {
    return handleDbError(error, "client delete");
  }
  logger.info("admin:client deleted", { userId: user.id, clientId: id.data });
  revalidateSite();
  redirect("/admin/clients");
}
