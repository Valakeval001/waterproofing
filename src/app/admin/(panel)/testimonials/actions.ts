"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { handleDbError, revalidateSite } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { formObject, testimonialFormSchema } from "@/lib/validation/admin";

export async function saveTestimonial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("EDITOR");
  const parsed = testimonialFormSchema.safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const { id, ...data } = parsed.data;
  try {
    if (id) await requireDb().testimonial.update({ where: { id }, data });
    else await requireDb().testimonial.create({ data });
  } catch (error) {
    return handleDbError(error, "testimonial save");
  }
  revalidateSite();
  if (!id) return ok("Testimonial added.");
  return ok("Testimonial saved.");
}

export async function deleteTestimonial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("ADMIN");
  const id = z.cuid().safeParse(formData.get("id"));
  if (!id.success) return fail("Invalid testimonial.");
  try {
    await requireDb().testimonial.delete({ where: { id: id.data } });
  } catch (error) {
    return handleDbError(error, "testimonial delete");
  }
  revalidateSite();
  redirect("/admin/testimonials");
}
