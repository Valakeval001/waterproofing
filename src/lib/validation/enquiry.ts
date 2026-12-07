import { z } from "zod";

/** Removes control characters (except newlines/tabs) and normalises whitespace. */
export function sanitizeText(value: string): string {
  return value
    .normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const text = (min: number, max: number, label: string) =>
  z
    .string({ error: `${label} is required` })
    .transform(sanitizeText)
    .pipe(z.string().min(min, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`).max(max, `${label} is too long`));

const optionalText = (max: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined))
    .pipe(z.string().max(max).optional())
    .transform((v) => v || undefined);

export const enquirySchema = z.object({
  name: text(2, 100, "Name"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address").max(160)),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d][\d\s()-]{7,18}$/, "Enter a valid phone number")
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a valid phone number"),
  location: optionalText(120),
  /** Service slug from the select, or empty. */
  service: optionalText(100),
  message: text(10, 3000, "Project requirement"),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
export type EnquiryField = keyof EnquiryInput;

/** Anti-spam fields that accompany the form. */
export const spamSchema = z.object({
  /** Honeypot: hidden from humans, bots fill it in. Must be empty. */
  website: z.string().optional(),
  /** Epoch ms when the form became interactive (set client-side after hydration). */
  startedAt: z.coerce.number().optional().catch(undefined),
});

export const MIN_FILL_MS = 2500;

/**
 * Honeypot + minimum fill time. `startedAt` is only set once JS hydrates, so it's
 * optional: no-JS submissions are still accepted (protected by honeypot + rate limits).
 */
export function isLikelySpam({ website, startedAt }: z.infer<typeof spamSchema>, now = Date.now()): boolean {
  if (website && website.trim() !== "") return true;
  if (startedAt && !Number.isNaN(startedAt)) return now - startedAt < MIN_FILL_MS;
  return false;
}
