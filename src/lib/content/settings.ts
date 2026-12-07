import { z } from "zod";
import type { SiteSettings } from "./types";

/** Zod schemas for each editable SiteSetting key. Used by the admin and when reading JSON from the DB. */
const valuePoint = z.object({ title: z.string().trim().min(1).max(80), body: z.string().trim().min(1).max(400) });
const url = z.union([z.url().max(300), z.literal(""), z.null()]).transform((v) => v || null);

export const settingsSchemas = {
  company: z.object({
    name: z.string().trim().min(2).max(80),
    shortName: z.string().trim().min(1).max(20),
    tagline: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(300),
  }),
  contact: z.object({
    phones: z.array(z.string().trim().regex(/^\+?[\d\s-]{8,20}$/, "Invalid phone number")).min(1).max(4),
    email: z.email().max(120),
    whatsapp: z.string().trim().regex(/^\d{10,15}$/, "Digits only, with country code (e.g. 919737075606)"),
    street: z.string().trim().min(2).max(120),
    locality: z.string().trim().max(80),
    city: z.string().trim().min(2).max(60),
    region: z.string().trim().max(60),
    postalCode: z.string().trim().max(12),
    country: z.string().trim().length(2),
    mapQuery: z.string().trim().min(3).max(200),
    hours: z.string().trim().max(120).nullable().optional().transform((v) => v || null),
  }),
  social: z.object({ linkedin: url, facebook: url, instagram: url, youtube: url }),
  home: z.object({
    heroEyebrow: z.string().trim().max(80),
    heroTitle: z.string().trim().min(5).max(90),
    heroSubtitle: z.string().trim().min(10).max(300),
    introTitle: z.string().trim().min(5).max(140),
    introBody: z.array(z.string().trim().min(1).max(600)).min(1).max(4),
    approach: z.array(z.string().trim().min(1).max(140)).max(6),
    experience: z.array(z.string().trim().min(1).max(100)).max(8),
  }),
  about: z.object({
    intro: z.array(z.string().trim().min(1).max(800)).min(1).max(6),
    vision: z.string().trim().min(10).max(500),
    mission: z.string().trim().min(10).max(500),
    values: z.array(valuePoint).max(6),
    methodology: z.array(z.string().trim().min(1).max(160)).max(10),
    capabilities: z.array(z.string().trim().min(1).max(160)).max(12),
    quality: z.string().trim().min(10).max(800),
    safety: z.string().trim().min(10).max(800),
  }),
  whyChoose: z.array(valuePoint).min(1).max(8),
  process: z.array(valuePoint).min(3).max(8),
} satisfies { [K in keyof SiteSettings]: z.ZodType };

export type SettingsKey = keyof typeof settingsSchemas;
export const settingsKeys = Object.keys(settingsSchemas) as SettingsKey[];

/** Overlay DB JSON values onto defaults; any invalid stored value falls back to the default for that key. */
export function mergeSettings(defaults: SiteSettings, rows: { key: string; value: unknown }[]): SiteSettings {
  const result: SiteSettings = structuredClone(defaults);
  for (const row of rows) {
    if (!(row.key in settingsSchemas)) continue;
    const key = row.key as SettingsKey;
    const parsed = settingsSchemas[key].safeParse(row.value);
    if (parsed.success) (result as Record<SettingsKey, unknown>)[key] = parsed.data;
  }
  return result;
}
