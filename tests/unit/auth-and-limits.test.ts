import { describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { hasRole, signSession, verifySession } from "@/lib/auth/token";
import { hashPassword, passwordSchema, verifyPassword } from "@/lib/auth/password";
import { clientIpFromHeaders, hashIp, MemoryRateLimiter } from "@/lib/rate-limit";

const secret = new TextEncoder().encode("x".repeat(48));
const otherSecret = new TextEncoder().encode("y".repeat(48));

describe("session tokens", () => {
  it("round-trips a signed session", async () => {
    const token = await signSession({ sub: "user1", role: "ADMIN", tv: 3 }, secret);
    expect(await verifySession(token, secret)).toEqual({ sub: "user1", role: "ADMIN", tv: 3 });
  });

  it("rejects tokens signed with another secret", async () => {
    const token = await signSession({ sub: "user1", role: "OWNER", tv: 0 }, otherSecret);
    expect(await verifySession(token, secret)).toBeNull();
  });

  it("rejects tampered tokens", async () => {
    const token = await signSession({ sub: "user1", role: "EDITOR", tv: 0 }, secret);
    const [h, p, s] = token.split(".");
    const payload = JSON.parse(Buffer.from(p, "base64url").toString());
    const forged = Buffer.from(JSON.stringify({ ...payload, role: "OWNER" })).toString("base64url");
    expect(await verifySession(`${h}.${forged}.${s}`, secret)).toBeNull();
  });

  it("rejects expired tokens", async () => {
    const token = await signSession({ sub: "user1", role: "ADMIN", tv: 0 }, secret, -10);
    expect(await verifySession(token, secret)).toBeNull();
  });

  it("rejects tokens with an unknown role or wrong issuer", async () => {
    const badRole = await new SignJWT({ role: "SUPERUSER", tv: 0 }).setProtectedHeader({ alg: "HS256" }).setSubject("u").setIssuer("vala-admin").setExpirationTime("1h").sign(secret);
    const badIssuer = await new SignJWT({ role: "OWNER", tv: 0 }).setProtectedHeader({ alg: "HS256" }).setSubject("u").setIssuer("other").setExpirationTime("1h").sign(secret);
    expect(await verifySession(badRole, secret)).toBeNull();
    expect(await verifySession(badIssuer, secret)).toBeNull();
    expect(await verifySession(undefined, secret)).toBeNull();
    expect(await verifySession("garbage", secret)).toBeNull();
  });

  it("orders roles OWNER > ADMIN > EDITOR", () => {
    expect(hasRole("OWNER", "ADMIN")).toBe(true);
    expect(hasRole("ADMIN", "ADMIN")).toBe(true);
    expect(hasRole("EDITOR", "ADMIN")).toBe(false);
    expect(hasRole("ADMIN", "OWNER")).toBe(false);
  });
});

describe("passwords", () => {
  it("hashes and verifies", async () => {
    const hash = await hashPassword("Correct-Horse-9");
    expect(hash).not.toContain("Correct");
    expect(await verifyPassword("Correct-Horse-9", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });

  it("enforces password strength", () => {
    expect(passwordSchema.safeParse("short1A").success).toBe(false);
    expect(passwordSchema.safeParse("alllowercase123").success).toBe(false);
    expect(passwordSchema.safeParse("Long-Enough-Pass1").success).toBe(true);
  });
});

describe("rate limiting", () => {
  it("allows up to the limit within a window, then blocks, then resets", () => {
    const rl = new MemoryRateLimiter(3, 1000);
    expect([rl.check("a", 0), rl.check("a", 1), rl.check("a", 2), rl.check("a", 3)]).toEqual([true, true, true, false]);
    expect(rl.check("b", 3)).toBe(true); // separate key
    expect(rl.check("a", 1001)).toBe(true); // new window
  });

  it("hashes IPs deterministically without exposing them", () => {
    const h = hashIp("203.0.113.9", "salt");
    expect(h).toBe(hashIp("203.0.113.9", "salt"));
    expect(h).not.toContain("203");
    expect(hashIp("203.0.113.9", "other")).not.toBe(h);
  });

  it("reads the first forwarded IP", () => {
    expect(clientIpFromHeaders(new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" }))).toBe("198.51.100.1");
    expect(clientIpFromHeaders(new Headers())).toBe("unknown");
  });
});
