import { createHash } from "node:crypto";

/**
 * Fixed-window in-memory rate limiter. On serverless this is per-instance, so it is
 * a first line of defence only; enquiry and login flows also enforce DB-backed limits
 * (enquiries per IP hash, per-account login lockout) which hold across instances.
 */
export class MemoryRateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Returns true if the request is allowed. */
  check(key: string, now = Date.now()): boolean {
    if (this.hits.size > 5000) this.prune(now);
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= this.limit;
  }

  reset(key: string) {
    this.hits.delete(key);
  }

  private prune(now: number) {
    for (const [k, v] of this.hits) if (v.resetAt <= now) this.hits.delete(k);
  }
}

/** One-way hash of the client IP so raw IPs are never stored. */
export function hashIp(ip: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 40);
}

export function clientIpFromHeaders(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export const enquiryLimiter = new MemoryRateLimiter(5, 10 * 60 * 1000);
export const loginLimiter = new MemoryRateLimiter(10, 15 * 60 * 1000);

/** DB-backed limit: max enquiries per IP hash within the window. */
export const ENQUIRY_DB_LIMIT = { max: 4, windowMs: 30 * 60 * 1000 };
