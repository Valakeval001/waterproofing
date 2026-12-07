import type { EnquiryStatus } from "@prisma/client";

export const ENQUIRY_STATUSES: { value: EnquiryStatus; label: string; className: string }[] = [
  { value: "NEW", label: "New", className: "bg-amber-100 text-amber-900 ring-amber-300" },
  { value: "CONTACTED", label: "Contacted", className: "bg-sky-50 text-sky-900 ring-sky-200" },
  { value: "IN_PROGRESS", label: "In progress", className: "bg-violet-50 text-violet-900 ring-violet-200" },
  { value: "CONVERTED", label: "Converted", className: "bg-emerald-50 text-emerald-900 ring-emerald-200" },
  { value: "CLOSED", label: "Closed", className: "bg-concrete-100 text-concrete-700 ring-concrete-300" },
];

export function statusMeta(status: EnquiryStatus) {
  return ENQUIRY_STATUSES.find((s) => s.value === status)!;
}

export function isEnquiryStatus(v: unknown): v is EnquiryStatus {
  return typeof v === "string" && ENQUIRY_STATUSES.some((s) => s.value === v);
}
