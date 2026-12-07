/**
 * Integration test for the enquiry pipeline against a real PostgreSQL database.
 * Runs only when TEST_DATABASE_URL is set (migrated + seeded), e.g. with `npm run db:local`:
 *
 *   TEST_DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/postgres?connection_limit=1&sslmode=disable&pgbouncer=true" npm test
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PrismaClient } from "@prisma/client";

const url = process.env.TEST_DATABASE_URL;
const TAG = `it-${Date.now()}`;

describe.skipIf(!url)("submitEnquiry (database)", () => {
  let db: PrismaClient;
  let submitEnquiry: typeof import("@/lib/enquiries").submitEnquiry;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.AUTH_SECRET = "z".repeat(48);
    delete process.env.RESEND_API_KEY; // never send real email from tests
    ({ submitEnquiry } = await import("@/lib/enquiries"));
    db = (await import("@/lib/db")).requireDb();
  });

  afterAll(async () => {
    await db?.enquiry.deleteMany({ where: { email: { endsWith: `@${TAG}.test` } } });
    await db?.$disconnect();
  });

  const payload = (n: number) => ({
    name: "Integration Tester",
    email: `user${n}@${TAG}.test`,
    phone: "+91 98200 12345",
    location: "Worli",
    service: "basement-waterproofing",
    message: "Water seeping into the basement parking after heavy rain.",
  });

  it("persists a valid enquiry with a service snapshot and hashed IP", async () => {
    const result = await submitEnquiry(payload(1), { ip: "198.51.100.10", userAgent: "vitest" });
    expect(result.ok).toBe(true);
    const id = result.ok ? result.id : null;
    expect(id).toBeTruthy();

    const row = await db.enquiry.findUniqueOrThrow({ where: { id: id! }, include: { service: true } });
    expect(row.status).toBe("NEW");
    expect(row.serviceName).toBe("Basement Waterproofing");
    expect(row.service?.slug).toBe("basement-waterproofing");
    expect(row.ipHash).toMatch(/^[a-f0-9]{40}$/);
    expect(row.ipHash).not.toContain("198.51");
  });

  it("returns field errors for invalid input without persisting", async () => {
    const before = await db.enquiry.count();
    const result = await submitEnquiry({ ...payload(2), email: "nope", message: "x" }, { ip: "198.51.100.11" });
    expect(result).toMatchObject({ ok: false, code: "invalid" });
    if (!result.ok && result.code === "invalid") {
      expect(Object.keys(result.fieldErrors).sort()).toEqual(["email", "message"]);
    }
    expect(await db.enquiry.count()).toBe(before);
  });

  it("silently drops honeypot spam", async () => {
    const before = await db.enquiry.count();
    const result = await submitEnquiry({ ...payload(3), website: "http://spam" }, { ip: "198.51.100.12" });
    expect(result).toEqual({ ok: true, id: null });
    expect(await db.enquiry.count()).toBe(before);
  });

  it("rate limits repeated submissions from one IP using the database", async () => {
    const ip = "198.51.100.99";
    const results = [];
    for (let i = 0; i < 5; i++) results.push(await submitEnquiry(payload(10 + i), { ip }));
    expect(results.slice(0, 4).every((r) => r.ok)).toBe(true);
    expect(results[4]).toEqual({ ok: false, code: "rate_limited" });
  });
});
