"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { handleDbError, revalidateSite } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";
import { paragraphs, slugify } from "@/lib/utils";
import { Prisma } from "@prisma/client";
import { categoryFormSchema, formObject, parseWorkItemsForm, projectFormSchema } from "@/lib/validation/admin";

export async function saveProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("EDITOR");
  const parsed = projectFormSchema.safeParse(formObject(formData, ["imageIds", "serviceIds", "categoryIds"]));
  if (!parsed.success) return fromZodError(parsed.error);
  const workItems = parseWorkItemsForm(formData);
  if (!workItems.ok) return { status: "error", message: "Please fix the following:", errors: workItems.errors };
  const { id, imageIds, serviceIds, categoryIds, description, ...data } = parsed.data;
  const db = requireDb();

  let savedId: string;
  try {
    savedId = await db.$transaction(async (tx) => {
      const payload = {
        ...data,
        description: paragraphs(description).join("\n\n"),
        workItems: workItems.items.length ? workItems.items : Prisma.DbNull,
        services: { set: serviceIds.map((sid) => ({ id: sid })) },
      };
      const project = id
        ? await tx.project.update({ where: { id }, data: payload })
        : await tx.project.create({ data: { ...payload, services: { connect: serviceIds.map((sid) => ({ id: sid })) } } });
      await tx.projectCategoryRelation.deleteMany({ where: { projectId: project.id } });
      await tx.projectCategoryRelation.createMany({ data: categoryIds.map((categoryId) => ({ projectId: project.id, categoryId })) });
      await tx.projectImage.deleteMany({ where: { projectId: project.id } });
      if (imageIds.length) {
        await tx.projectImage.createMany({ data: imageIds.map((mediaId, sortOrder) => ({ projectId: project.id, mediaId, sortOrder })) });
      }
      return project.id;
    });
  } catch (error) {
    return handleDbError(error, "project save");
  }

  logger.info("admin:project saved", { userId: user.id, projectId: savedId });
  revalidateSite();
  if (!id) redirect(`/admin/projects/${savedId}?created=1`);
  return ok("Project saved.");
}

export async function deleteProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("ADMIN");
  const id = z.cuid().safeParse(formData.get("id"));
  if (!id.success) return fail("Invalid project.");
  try {
    await requireDb().project.delete({ where: { id: id.data } });
  } catch (error) {
    return handleDbError(error, "project delete");
  }
  logger.info("admin:project deleted", { userId: user.id, projectId: id.data });
  revalidateSite();
  redirect("/admin/projects");
}

export async function createCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("EDITOR");
  const parsed = categoryFormSchema.safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const db = requireDb();
  try {
    const max = await db.projectCategory.aggregate({ _max: { sortOrder: true } });
    await db.projectCategory.create({ data: { name: parsed.data.name, slug: slugify(parsed.data.name), sortOrder: (max._max.sortOrder ?? 0) + 1 } });
  } catch (error) {
    return handleDbError(error, "category create");
  }
  revalidateSite();
  return ok("Category added.");
}

export async function deleteCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("ADMIN");
  const id = z.cuid().safeParse(formData.get("id"));
  if (!id.success) return fail("Invalid category.");
  const db = requireDb();
  const inUse = await db.projectCategoryRelation.count({ where: { categoryId: id.data } });
  if (inUse) return fail(`This category is used by ${inUse} project(s). Reassign them first.`);
  await db.projectCategory.delete({ where: { id: id.data } });
  revalidateSite();
  return ok("Category deleted.");
}
