"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { EnquiryStatus } from "@prisma/client";
import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";
import { sanitizeText } from "@/lib/validation/enquiry";

const id = z.cuid();

const statusSchema = z.object({
  id,
  status: z.enum(EnquiryStatus),
});

export async function updateEnquiryStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("ADMIN");
  const parsed = statusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const db = requireDb();
  await db.enquiry.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } });
  logger.info("admin:enquiry status", { userId: user.id, enquiryId: parsed.data.id, status: parsed.data.status });
  revalidatePath("/admin", "layout");
  return ok("Status updated.");
}

const noteSchema = z.object({
  enquiryId: id,
  body: z.string().transform(sanitizeText).pipe(z.string().min(1, "Note cannot be empty").max(2000)),
});

export async function addEnquiryNote(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("ADMIN");
  const parsed = noteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  await requireDb().enquiryNote.create({ data: { enquiryId: parsed.data.enquiryId, body: parsed.data.body, authorId: user.id } });
  revalidatePath(`/admin/enquiries/${parsed.data.enquiryId}`);
  return ok("Note added.");
}

export async function deleteEnquiry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("ADMIN");
  const parsed = id.safeParse(formData.get("id"));
  if (!parsed.success) return fail("Invalid enquiry.");
  await requireDb().enquiry.delete({ where: { id: parsed.data } });
  logger.info("admin:enquiry deleted", { userId: user.id, enquiryId: parsed.data });
  revalidatePath("/admin", "layout");
  redirect("/admin/enquiries");
}
