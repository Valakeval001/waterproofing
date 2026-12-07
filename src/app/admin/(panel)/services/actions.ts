"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { handleDbError, revalidateSite } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";
import { formObject, parseServiceVideosForm, serviceFormSchema } from "@/lib/validation/admin";
import { paragraphs } from "@/lib/utils";

export async function saveService(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("EDITOR");
  const parsed = serviceFormSchema.safeParse(formObject(formData, ["galleryIds"]));
  if (!parsed.success) return fromZodError(parsed.error);
  const videos = parseServiceVideosForm(formData);
  if (!videos.ok) return { status: "error", message: "Please fix the following:", errors: videos.errors };
  const { id, galleryIds, overview, ...data } = parsed.data;
  const db = requireDb();

  let savedId: string;
  try {
    savedId = await db.$transaction(async (tx) => {
      const payload = { ...data, overview: paragraphs(overview).join("\n\n") };
      const service = id ? await tx.service.update({ where: { id }, data: payload }) : await tx.service.create({ data: payload });
      await tx.serviceVideo.deleteMany({ where: { serviceId: service.id } });
      if (videos.videos.length) {
        await tx.serviceVideo.createMany({ data: videos.videos.map((v, sortOrder) => ({ ...v, serviceId: service.id, sortOrder })) });
      }
      await tx.serviceImage.deleteMany({ where: { serviceId: service.id } });
      if (galleryIds.length) {
        await tx.serviceImage.createMany({ data: galleryIds.map((mediaId, sortOrder) => ({ serviceId: service.id, mediaId, sortOrder })) });
      }
      return service.id;
    });
  } catch (error) {
    return handleDbError(error, "service save");
  }

  logger.info("admin:service saved", { userId: user.id, serviceId: savedId });
  revalidateSite();
  if (!id) redirect(`/admin/services/${savedId}?created=1`);
  return ok("Service saved.");
}

export async function deleteService(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("ADMIN");
  const id = z.cuid().safeParse(formData.get("id"));
  if (!id.success) return fail("Invalid service.");
  try {
    await requireDb().service.delete({ where: { id: id.data } });
  } catch (error) {
    return handleDbError(error, "service delete");
  }
  logger.info("admin:service deleted", { userId: user.id, serviceId: id.data });
  revalidateSite();
  redirect("/admin/services");
}
