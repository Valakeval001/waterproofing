import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { sendEnquiryAcknowledgement, sendEnquiryNotification } from "@/lib/email";
import { ENQUIRY_DB_LIMIT, enquiryLimiter, hashIp } from "@/lib/rate-limit";
import { getServices, getSiteSettings } from "@/lib/content/repository";
import { enquirySchema, isLikelySpam, spamSchema, type EnquiryField } from "@/lib/validation/enquiry";

export type SubmitResult =
  | { ok: true; id: string | null }
  | { ok: false; code: "invalid"; fieldErrors: Partial<Record<EnquiryField, string>> }
  | { ok: false; code: "rate_limited" | "unavailable" };

/**
 * Core enquiry pipeline shared by the contact form server action and the JSON API:
 * spam checks → validation → rate limiting → persist → notify (non-blocking failures).
 */
export async function submitEnquiry(raw: Record<string, unknown>, meta: { ip: string; userAgent?: string | null }): Promise<SubmitResult> {
  // Silently accept obvious bot submissions without storing them (don't tip off bots).
  if (isLikelySpam(spamSchema.parse({ website: raw.website ?? undefined, startedAt: raw.startedAt ?? undefined }))) {
    logger.warn("enquiry:spam rejected");
    return { ok: true, id: null };
  }

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<EnquiryField, string>> = {};
    for (const [field, messages] of Object.entries(z.flattenError(parsed.error).fieldErrors)) {
      if (messages?.[0]) fieldErrors[field as EnquiryField] = messages[0];
    }
    return { ok: false, code: "invalid", fieldErrors };
  }
  const input = parsed.data;

  const ipHash = hashIp(meta.ip, env.AUTH_SECRET ?? "vala-enquiry-salt");
  if (!enquiryLimiter.check(ipHash)) return { ok: false, code: "rate_limited" };

  const services = await getServices();
  const service = input.service ? services.find((s) => s.slug === input.service) : undefined;
  const serviceName = service?.title ?? null;

  let id: string | null = null;
  if (db) {
    try {
      const recent = await db.enquiry.count({
        where: { ipHash, createdAt: { gte: new Date(Date.now() - ENQUIRY_DB_LIMIT.windowMs) } },
      });
      if (recent >= ENQUIRY_DB_LIMIT.max) return { ok: false, code: "rate_limited" };

      const dbService = service ? await db.service.findUnique({ where: { slug: service.slug }, select: { id: true } }) : null;
      const created = await db.enquiry.create({
        data: {
          name: input.name,
          email: input.email,
          phone: input.phone,
          location: input.location,
          message: input.message,
          serviceId: dbService?.id,
          serviceName,
          ipHash,
          userAgent: meta.userAgent?.slice(0, 300),
        },
        select: { id: true },
      });
      id = created.id;
    } catch (error) {
      logger.error("enquiry:persist failed", { error });
      // Fall through: still try to deliver by email so the lead isn't lost.
    }
  }

  const emailData = { id, ...input, serviceName };
  const notified = await sendEnquiryNotification(emailData);

  if (!id && !notified) {
    logger.error("enquiry:lost — neither database nor email delivery succeeded");
    return { ok: false, code: "unavailable" };
  }

  const settings = await getSiteSettings();
  await sendEnquiryAcknowledgement(emailData, { phone: settings.contact.phones[0], email: settings.contact.email });

  logger.info("enquiry:received", { id, service: service?.slug ?? null, notified });
  return { ok: true, id };
}
