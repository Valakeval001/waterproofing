import { enquiryWhere } from "@/lib/admin/enquiry-query";
import { getCurrentAdmin, hasRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { logger } from "@/lib/logger";

/** Escapes a CSV cell and neutralises spreadsheet formula injection. */
function cell(value: unknown): string {
  let s = value === null || value === undefined ? "" : value instanceof Date ? value.toISOString() : String(value);
  const isPhone = /^\+[\d\s()-]+$/.test(s);
  if (/^[=+\-@\t\r]/.test(s) && !isPhone) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const user = await getCurrentAdmin();
  if (!user || !hasRole(user.role, "ADMIN")) return new Response("Forbidden", { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const rows = await requireDb().enquiry.findMany({
    where: enquiryWhere(params),
    orderBy: { createdAt: "desc" },
    take: 10_000,
    select: { createdAt: true, name: true, phone: true, email: true, location: true, serviceName: true, status: true, message: true },
  });

  const header = ["Received", "Name", "Phone", "Email", "Location", "Service", "Status", "Requirement"];
  const csv = [header.map(cell).join(","), ...rows.map((r) => [r.createdAt, r.name, r.phone, r.email, r.location, r.serviceName, r.status, r.message].map(cell).join(","))].join("\r\n");
  logger.info("admin:enquiries exported", { userId: user.id, count: rows.length });

  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="vala-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
