"use server";

import { z } from "zod";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { handleDbError, revalidateSite } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { deleteImage, MAX_UPLOAD_BYTES, sniffImageType, uploadImage } from "@/lib/cloudinary";
import { requireDb } from "@/lib/db";
import { features } from "@/lib/env";
import { logger } from "@/lib/logger";
import { sanitizeText } from "@/lib/validation/enquiry";
import { formObject, mediaMetaSchema } from "@/lib/validation/admin";

const uploadMeta = z.object({
  alt: z.string().transform(sanitizeText).pipe(z.string().min(3, "Alt text must describe the image (min 3 characters)").max(200)),
  folder: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{1,40}$/)
    .catch("projects"),
  isRepresentative: z
    .string()
    .optional()
    .transform((v) => v === "on"),
});

export async function uploadMedia(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("EDITOR");
  if (!features.cloudinary) return fail("Uploads are disabled: Cloudinary environment variables are not set.");

  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return fail("Choose at least one image.");
  if (files.length > 10) return fail("Upload up to 10 images at a time.");
  const meta = uploadMeta.safeParse(formObject(formData));
  if (!meta.success) return fromZodError(meta.error);

  const db = requireDb();
  const errors: string[] = [];
  let uploaded = 0;

  for (const [i, file] of files.entries()) {
    if (file.size > MAX_UPLOAD_BYTES) {
      errors.push(`${file.name}: larger than 10 MB`);
      continue;
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!sniffImageType(buffer.subarray(0, 16))) {
      errors.push(`${file.name}: not a JPEG, PNG, WebP or AVIF image`);
      continue;
    }
    try {
      const result = await uploadImage(buffer, meta.data.folder);
      await db.mediaAsset.create({
        data: {
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          format: result.format,
          folder: meta.data.folder,
          alt: files.length > 1 ? `${meta.data.alt} (${i + 1})` : meta.data.alt,
          isRepresentative: meta.data.isRepresentative,
        },
      });
      uploaded++;
    } catch (error) {
      logger.error("admin:media upload failed", { error, file: file.name });
      errors.push(`${file.name}: upload failed`);
    }
  }

  logger.info("admin:media uploaded", { userId: user.id, uploaded, failed: errors.length });
  if (!uploaded) return { status: "error", message: "No images were uploaded.", errors };
  return { status: "success", message: `${uploaded} image(s) uploaded.${errors.length ? " Some files were skipped." : ""}`, errors };
}

export async function updateMedia(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("EDITOR");
  const parsed = mediaMetaSchema.safeParse(formObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);
  const { id, ...data } = parsed.data;
  try {
    await requireDb().mediaAsset.update({ where: { id }, data });
  } catch (error) {
    return handleDbError(error, "media update");
  }
  revalidateSite();
  return ok("Image details saved.");
}

export async function deleteMedia(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("ADMIN");
  const id = z.cuid().safeParse(formData.get("id"));
  if (!id.success) return fail("Invalid image.");
  const db = requireDb();
  const asset = await db.mediaAsset.findUnique({
    where: { id: id.data },
    include: { _count: { select: { serviceHeroes: true, serviceImages: true, projectCovers: true, projectImages: true, industries: true, clientLogos: true } } },
  });
  if (!asset) return fail("Image not found.");
  const uses = Object.values(asset._count).reduce((a, b) => a + b, 0);
  if (uses > 0) return fail(`This image is used in ${uses} place(s). Remove it from those services, projects or clients first.`);

  if (asset.publicId && features.cloudinary) {
    try {
      await deleteImage(asset.publicId);
    } catch (error) {
      logger.error("admin:cloudinary delete failed", { error, publicId: asset.publicId });
      return fail("Could not delete the file from Cloudinary. Try again.");
    }
  }
  await db.mediaAsset.delete({ where: { id: asset.id } });
  logger.info("admin:media deleted", { userId: user.id, mediaId: asset.id });
  revalidateSite();
  return ok("Image deleted.");
}
