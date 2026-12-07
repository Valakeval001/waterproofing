import "server-only";
import { PrismaClient } from "@prisma/client";
import { env } from "./env";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  return new PrismaClient({
    // Query errors are handled and logged by the callers (see lib/logger.ts), so Prisma's own
    // multi-line error dumps are suppressed to keep the terminal readable.
    log: ["warn"],
  });
}

/** Null when DATABASE_URL is not configured — callers must handle the fallback. */
export const db: PrismaClient | null = env.DATABASE_URL
  ? (globalForPrisma.prisma ??= createClient())
  : null;

/** For admin/server code paths that cannot work without a database. */
export function requireDb(): PrismaClient {
  if (!db) throw new Error("DATABASE_URL is not configured");
  return db;
}
