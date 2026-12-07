import { z } from "zod";

/** A project/work-item video: a site path under /videos/ or an https URL (e.g. Cloudinary). */
export const videoUrlSchema = z.union([
  z.string().regex(/^\/videos\/[A-Za-z0-9._\-/]+\.(mp4|webm)$/, "Use a path like /videos/name.mp4"),
  z.url({ protocol: /^https$/ }).max(500),
]);

/**
 * Shape of Project.workItems (JSON column): distinct pieces of work done on a project,
 * in display order. `highlight` marks an item shown as a highlighted sub-item of the
 * item before it (e.g. Brickbat Coba under Terrace Waterproofing). Each item may have
 * its own video, shown under its description.
 */
export const storedWorkItemSchema = z.object({
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().max(80).nullish(),
  workExecuted: z.string().trim().max(160).nullish(),
  description: z.string().trim().min(10).max(1200),
  highlight: z.boolean().optional(),
  imageId: z.string().nullish(),
  videoUrl: videoUrlSchema.nullish(),
  videoTitle: z.string().trim().max(120).nullish(),
  videoPosterId: z.string().nullish(),
});

export const storedWorkItemsSchema = z.array(storedWorkItemSchema).max(12);
export type StoredWorkItem = z.infer<typeof storedWorkItemSchema>;

/** Parses the JSON column defensively: anything invalid yields no items rather than an error. */
export function parseStoredWorkItems(value: unknown): StoredWorkItem[] {
  const parsed = storedWorkItemsSchema.safeParse(value ?? []);
  return parsed.success ? parsed.data : [];
}
