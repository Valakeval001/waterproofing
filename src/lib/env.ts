import "server-only";
import { z } from "zod";

/**
 * Server environment validation. Optional integrations (DB, email, Cloudinary)
 * degrade gracefully when unset so the public site can always build and render.
 * Secrets are never imported into client components.
 */
const optionalString = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v))
  .optional();

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),

  DATABASE_URL: optionalString,

  /** ≥32 chars. Signs admin session JWTs and salts IP hashes. */
  AUTH_SECRET: optionalString.refine((v) => v === undefined || v.length >= 32, {
    message: "AUTH_SECRET must be at least 32 characters",
  }),

  RESEND_API_KEY: optionalString,
  /** e.g. "Vala Waterproofing <enquiries@yourdomain.com>" — domain must be verified in Resend. */
  EMAIL_FROM: optionalString,
  /** Comma-separated list of staff addresses that receive new-enquiry notifications. */
  ENQUIRY_NOTIFY_EMAIL: optionalString,

  CLOUDINARY_CLOUD_NAME: optionalString,
  CLOUDINARY_API_KEY: optionalString,
  CLOUDINARY_API_SECRET: optionalString,
  CLOUDINARY_FOLDER: z.string().default("vala-waterproofing"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  // Fail fast with a readable message rather than obscure runtime errors.
  console.error("❌ Invalid environment variables:", z.prettifyError(parsed.error));
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;

export const features = {
  database: Boolean(env.DATABASE_URL),
  auth: Boolean(env.DATABASE_URL && env.AUTH_SECRET),
  email: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
  cloudinary: Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET),
} as const;

export function requireAuthSecret(): Uint8Array {
  if (!env.AUTH_SECRET) throw new Error("AUTH_SECRET is not configured");
  return new TextEncoder().encode(env.AUTH_SECRET);
}
