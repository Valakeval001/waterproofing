import "server-only";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";
import { fail, type ActionState } from "./action-state";

/** Purge all cached public pages after a content change. */
export function revalidateSite() {
  revalidatePath("/", "layout");
}

/** Converts known Prisma errors into friendly admin messages. */
export function handleDbError(error: unknown, context: string): ActionState {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = (error.meta?.target as string[] | string | undefined)?.toString() ?? "value";
      return fail(`That ${target.includes("slug") ? "URL slug" : target} is already in use. Choose a different one.`);
    }
    if (error.code === "P2025") return fail("The record no longer exists. Refresh the page.");
    if (error.code === "P2003") return fail("This record is referenced elsewhere and cannot be changed this way.");
  }
  logger.error(`admin:${context} failed`, { error });
  return fail("Something went wrong while saving. Please try again.");
}

export async function getMediaOptions() {
  return requireDb().mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, url: true, alt: true, isRepresentative: true },
  });
}
