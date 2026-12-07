import { jwtVerify, SignJWT } from "jose";

/**
 * Edge-safe session token helpers (used by middleware and server code).
 * No DB access here — full revocation checks happen in ./session.ts.
 */
export const SESSION_COOKIE = "vala_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export type Role = "OWNER" | "ADMIN" | "EDITOR";

export interface SessionPayload {
  sub: string;
  role: Role;
  /** Token version — must match AdminUser.tokenVersion. */
  tv: number;
}

const ISSUER = "vala-admin";

export async function signSession(payload: SessionPayload, secret: Uint8Array, ttlSeconds = SESSION_TTL_SECONDS): Promise<string> {
  return new SignJWT({ role: payload.role, tv: payload.tv })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secret);
}

export async function verifySession(token: string | undefined, secret: Uint8Array): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { issuer: ISSUER, algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.tv !== "number") return null;
    if (payload.role !== "OWNER" && payload.role !== "ADMIN" && payload.role !== "EDITOR") return null;
    return { sub: payload.sub, role: payload.role, tv: payload.tv };
  } catch {
    return null;
  }
}

const RANK: Record<Role, number> = { EDITOR: 1, ADMIN: 2, OWNER: 3 };

export function hasRole(actual: Role, required: Role): boolean {
  return RANK[actual] >= RANK[required];
}
