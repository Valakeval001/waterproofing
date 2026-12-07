import { NextResponse } from "next/server";
import { submitEnquiry } from "@/lib/enquiries";
import { clientIpFromHeaders } from "@/lib/rate-limit";
import { absoluteUrl } from "@/lib/utils";

/**
 * JSON endpoint for enquiries (e.g. future landing pages or integrations).
 * Same validation, spam protection and rate limiting as the contact form.
 */
export async function POST(request: Request) {
  // Same-origin only: reject cross-site browser posts.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(absoluteUrl("/")).origin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Expected application/json" }, { status: 415 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const result = await submitEnquiry(body as Record<string, unknown>, {
    ip: clientIpFromHeaders(request.headers),
    userAgent: request.headers.get("user-agent"),
  });

  if (result.ok) return NextResponse.json({ ok: true }, { status: 201 });
  if (result.code === "invalid") return NextResponse.json({ ok: false, fieldErrors: result.fieldErrors }, { status: 422 });
  if (result.code === "rate_limited") return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 });
  return NextResponse.json({ ok: false, error: "Service unavailable" }, { status: 503 });
}
