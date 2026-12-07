import { z } from "zod";
import { lines, slugify } from "@/lib/utils";
import { sanitizeText } from "./enquiry";
import { storedWorkItemsSchema, videoUrlSchema, type StoredWorkItem } from "@/lib/content/work-items";

/** FormData → plain object. Keys listed in `arrays` are collected with getAll(). */
export function formObject(fd: FormData, arrays: string[] = []): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of fd.entries()) {
    if (key.startsWith("$ACTION")) continue;
    if (typeof value !== "string") continue;
    if (arrays.includes(key)) ((out[key] as string[] | undefined) ??= []).push(value);
    else out[key] = value;
  }
  for (const a of arrays) out[a] ??= [];
  return out;
}

const text = (min: number, max: number) => z.string().transform(sanitizeText).pipe(z.string().min(min).max(max));
const optionalText = (max: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeText(v) : ""))
    .pipe(z.string().max(max))
    .transform((v) => v || null);
const lineList = (maxItems: number, maxLen = 200) =>
  z
    .string()
    .optional()
    .transform((v) => lines(v).map(sanitizeText))
    .pipe(z.array(z.string().min(1).max(maxLen)).max(maxItems));
const checkbox = z
  .string()
  .optional()
  .transform((v) => v === "on" || v === "true");
const id = z.cuid();
const optionalId = z
  .string()
  .optional()
  .transform((v) => v || null)
  .pipe(id.nullable());
const sortOrder = z.coerce.number().int().min(0).max(9999).catch(0);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only");

/** Uses the explicit slug if given, otherwise derives one from the title. */
function withSlug<T extends { slug?: string | null; title: string }>(data: T) {
  return { ...data, slug: data.slug || slugify(data.title) };
}

export const serviceFormSchema = z
  .object({
    id: optionalId,
    title: text(3, 120),
    shortTitle: text(2, 60),
    slug: z.union([slugSchema, z.literal("")]).optional(),
    group: text(2, 40),
    summary: text(10, 300),
    overview: text(10, 6000),
    problems: lineList(12),
    // Optional: the "How we solve it" section is hidden when there is nothing to show.
    solution: optionalText(2000).transform((v) => v ?? ""),
    // Optional: the public page hides the "Working method" column when no steps are given.
    methods: lineList(15),
    scope: lineList(15),
    materials: lineList(15),
    applications: lineList(15),
    heroImageId: optionalId,
    galleryIds: z.array(id).max(30),
    sortOrder,
    published: checkbox,
    seoTitle: optionalText(70),
    seoDescription: optionalText(170),
  })
  .transform(withSlug);

export const projectFormSchema = z
  .object({
    id: optionalId,
    title: text(3, 140),
    slug: z.union([slugSchema, z.literal("")]).optional(),
    summary: text(10, 300),
    description: text(10, 6000),
    categoryIds: z.array(id).min(1, "Select at least one category").max(10),
    clientId: optionalId,
    industryId: optionalId,
    serviceIds: z.array(id).max(20),
    location: optionalText(120),
    completedYear: z
      .string()
      .optional()
      .transform((v) => (v ? Number(v) : null))
      .pipe(z.number().int().min(1950).max(2100).nullable()),
    scope: lineList(20),
    challenges: optionalText(3000),
    solution: optionalText(3000),
    results: optionalText(3000),
    workExecuted: optionalText(120),
    purpose: optionalText(500),
    videoUrl: z
      .string()
      .trim()
      .optional()
      .transform((v) => v || null)
      .pipe(videoUrlSchema.nullable()),
    videoPosterId: optionalId,
    videoTitle: optionalText(120),
    coverImageId: optionalId,
    imageIds: z.array(id).max(60),
    featured: checkbox,
    published: checkbox,
    sortOrder,
    seoTitle: optionalText(70),
    seoDescription: optionalText(170),
  })
  .transform(withSlug);

export const clientFormSchema = z
  .object({
    id: optionalId,
    name: text(2, 120),
    slug: z.union([slugSchema, z.literal("")]).optional(),
    description: optionalText(1000),
    website: z
      .union([z.url({ protocol: /^https?$/ }).max(300), z.literal("")])
      .optional()
      .transform((v) => v || null),
    logoId: optionalId,
    sortOrder,
  })
  .transform((d) => ({ ...d, slug: d.slug || slugify(d.name) }));

export const categoryFormSchema = z.object({ name: text(2, 40) });

export const testimonialFormSchema = z.object({
  id: optionalId,
  clientName: text(2, 100),
  clientRole: optionalText(100),
  company: optionalText(120),
  quote: text(10, 1200),
  projectId: optionalId,
  sourceNote: optionalText(500),
  published: checkbox,
  sortOrder,
});

export const mediaMetaSchema = z.object({
  id,
  alt: text(3, 200),
  folder: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{1,40}$/, "Folder: lowercase letters, numbers, hyphens")
    .catch("general"),
  isRepresentative: checkbox,
});

export const seoFormSchema = z.object({
  path: z
    .string()
    .trim()
    .regex(/^\/[a-z0-9\-/]*$/, "Path must start with / and contain only lowercase letters, numbers, hyphens"),
  title: text(5, 70),
  description: text(20, 170),
  ogImageUrl: z.union([z.url().max(500), z.literal("")]).transform((v) => v || null),
});

/** Max slots rendered in the admin form (existing items + blanks). */
export const WORK_ITEM_SLOTS = 8;

/**
 * Collects `workItems.<i>.<field>` inputs into validated work items.
 * Slots with an empty title and description are ignored.
 */
export function parseWorkItemsForm(fd: FormData): { ok: true; items: StoredWorkItem[] } | { ok: false; errors: string[] } {
  const raw: Record<string, unknown>[] = [];
  for (let i = 0; i < WORK_ITEM_SLOTS; i++) {
    const get = (f: string) => {
      const v = fd.get(`workItems.${i}.${f}`);
      return typeof v === "string" ? sanitizeText(v) : "";
    };
    const title = get("title");
    const description = get("description");
    if (!title && !description) continue;
    const imageId = get("imageId");
    const videoPosterId = get("videoPosterId");
    raw.push({
      title,
      description,
      category: get("category") || null,
      workExecuted: get("workExecuted") || null,
      ...(fd.get(`workItems.${i}.highlight`) === "on" ? { highlight: true } : {}),
      imageId: imageId && /^c[a-z0-9]{20,}$/.test(imageId) ? imageId : null,
      videoUrl: get("videoUrl") || null,
      videoTitle: get("videoTitle") || null,
      videoPosterId: videoPosterId && /^c[a-z0-9]{20,}$/.test(videoPosterId) ? videoPosterId : null,
    });
  }
  const parsed = storedWorkItemsSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((i) => `Work item ${Number(i.path[0]) + 1} ${String(i.path[1] ?? "")}: ${i.message}`) };
  }
  return { ok: true, items: parsed.data };
}

/** Max video slots in the service editor. */
export const SERVICE_VIDEO_SLOTS = 4;

export interface ServiceVideoInput {
  url: string;
  title: string | null;
  description: string | null;
  posterId: string | null;
}

/** Collects `videos.<i>.<field>` inputs (in slot order); slots without a URL are ignored. */
export function parseServiceVideosForm(fd: FormData): { ok: true; videos: ServiceVideoInput[] } | { ok: false; errors: string[] } {
  const videos: ServiceVideoInput[] = [];
  const errors: string[] = [];
  for (let i = 0; i < SERVICE_VIDEO_SLOTS; i++) {
    const get = (f: string) => {
      const v = fd.get(`videos.${i}.${f}`);
      return typeof v === "string" ? sanitizeText(v) : "";
    };
    const url = get("url");
    if (!url) continue;
    if (!videoUrlSchema.safeParse(url).success) {
      errors.push(`Video ${i + 1}: use a path like /videos/name.mp4 or an https link`);
      continue;
    }
    const title = get("title").slice(0, 120) || null;
    const description = get("description").slice(0, 400) || null;
    const posterId = get("posterId");
    videos.push({ url, title, description, posterId: /^c[a-z0-9]{20,}$/.test(posterId) ? posterId : null });
  }
  return errors.length ? { ok: false, errors } : { ok: true, videos };
}
