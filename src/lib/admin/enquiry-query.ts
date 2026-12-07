import type { Prisma } from "@prisma/client";
import { isEnquiryStatus } from "./enquiry-status";

export interface EnquiryFilters {
  q?: string;
  status?: string;
  service?: string;
  from?: string;
  to?: string;
}

/** Builds a Prisma where-clause from list/export filters (shared so both stay in sync). */
export function enquiryWhere(f: EnquiryFilters): Prisma.EnquiryWhereInput {
  const where: Prisma.EnquiryWhereInput = {};
  const q = f.q?.trim().slice(0, 100);
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { location: { contains: q, mode: "insensitive" } },
      { message: { contains: q, mode: "insensitive" } },
    ];
  }
  if (isEnquiryStatus(f.status)) where.status = f.status;
  if (f.service) where.serviceName = f.service === "general" ? null : f.service;
  const from = f.from ? new Date(f.from) : null;
  const to = f.to ? new Date(`${f.to}T23:59:59.999`) : null;
  if ((from && !isNaN(+from)) || (to && !isNaN(+to))) {
    where.createdAt = {
      ...(from && !isNaN(+from) ? { gte: from } : {}),
      ...(to && !isNaN(+to) ? { lte: to } : {}),
    };
  }
  return where;
}
