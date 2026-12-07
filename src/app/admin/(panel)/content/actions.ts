"use server";

import type { Prisma } from "@prisma/client";
import { fail, fromZodError, ok, type ActionState } from "@/lib/admin/action-state";
import { handleDbError, revalidateSite } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { settingsKeys, settingsSchemas, type SettingsKey } from "@/lib/content/settings";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";
import { lines, paragraphs } from "@/lib/utils";

/** "Title | Body" per line → [{ title, body }] */
function pairs(value: string) {
  return lines(value).map((l) => {
    const [title, ...rest] = l.split("|");
    return { title: title.trim(), body: rest.join("|").trim() };
  });
}

/** Maps flat form fields onto the JSON shape of each settings key. */
function buildValue(key: SettingsKey, fd: FormData): unknown {
  const s = (name: string) => String(fd.get(name) ?? "");
  switch (key) {
    case "company":
      return { name: s("name"), shortName: s("shortName"), tagline: s("tagline"), description: s("description") };
    case "contact":
      return {
        phones: lines(s("phones")),
        email: s("email"),
        whatsapp: s("whatsapp").replace(/\D/g, ""),
        street: s("street"),
        locality: s("locality"),
        city: s("city"),
        region: s("region"),
        postalCode: s("postalCode"),
        country: s("country").toUpperCase(),
        mapQuery: s("mapQuery"),
        hours: s("hours") || null,
      };
    case "social":
      return { linkedin: s("linkedin"), facebook: s("facebook"), instagram: s("instagram"), youtube: s("youtube") };
    case "home":
      return {
        heroEyebrow: s("heroEyebrow"),
        heroTitle: s("heroTitle"),
        heroSubtitle: s("heroSubtitle"),
        introTitle: s("introTitle"),
        introBody: paragraphs(s("introBody")),
        approach: lines(s("approach")),
        experience: lines(s("experience")),
      };
    case "about":
      return {
        intro: paragraphs(s("intro")),
        vision: s("vision"),
        mission: s("mission"),
        values: pairs(s("values")),
        methodology: lines(s("methodology")),
        capabilities: lines(s("capabilities")),
        quality: s("quality"),
        safety: s("safety"),
      };
    case "whyChoose":
    case "process":
      return pairs(s("items"));
  }
}

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("ADMIN");
  const key = String(formData.get("key"));
  if (!settingsKeys.includes(key as SettingsKey)) return fail("Unknown settings section.");
  const k = key as SettingsKey;
  const parsed = settingsSchemas[k].safeParse(buildValue(k, formData));
  if (!parsed.success) return fromZodError(parsed.error);

  try {
    const value = parsed.data as Prisma.InputJsonValue;
    await requireDb().siteSetting.upsert({ where: { key: k }, create: { key: k, value }, update: { value } });
  } catch (error) {
    return handleDbError(error, "settings save");
  }
  logger.info("admin:settings saved", { userId: user.id, key: k });
  revalidateSite();
  return ok("Saved. The website has been updated.");
}
