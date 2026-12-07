"use server";

import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { handleDbError, revalidateSite } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { formObject, seoFormSchema } from "@/lib/validation/admin";

export async function saveSeo(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("ADMIN");
  const parsed = seoFormSchema.safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const { path, ...data } = parsed.data;
  try {
    await requireDb().seoSetting.upsert({ where: { path }, create: { path, ...data }, update: data });
  } catch (error) {
    return handleDbError(error, "seo save");
  }
  revalidateSite();
  return ok(`SEO for ${path} saved.`);
}

export async function deleteSeo(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("ADMIN");
  const id = z.cuid().safeParse(formData.get("id"));
  if (!id.success) return fail("Invalid entry.");
  await requireDb().seoSetting.delete({ where: { id: id.data } });
  revalidateSite();
  return ok("Override removed. The page uses its default SEO again.");
}
