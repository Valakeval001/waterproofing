"use server";

import { headers } from "next/headers";
import { submitEnquiry } from "@/lib/enquiries";
import { clientIpFromHeaders } from "@/lib/rate-limit";
import type { EnquiryField } from "@/lib/validation/enquiry";

export interface EnquiryFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<EnquiryField, string>>;
  /** Echo of submitted values so the form keeps input after a failed submit. */
  values?: Record<string, string>;
}

const FIELDS = ["name", "email", "phone", "location", "service", "message", "website", "startedAt"] as const;

export async function submitEnquiryAction(_prev: EnquiryFormState, formData: FormData): Promise<EnquiryFormState> {
  const raw: Record<string, string> = {};
  for (const f of FIELDS) {
    const v = formData.get(f);
    if (typeof v === "string") raw[f] = v;
  }
  const h = await headers();
  const result = await submitEnquiry(raw, { ip: clientIpFromHeaders(h), userAgent: h.get("user-agent") });

  if (result.ok) {
    return { status: "success", message: "Thank you. Your enquiry has been received. Our team will contact you shortly." };
  }
  const values = Object.fromEntries(Object.entries(raw).filter(([k]) => k !== "website" && k !== "startedAt"));
  switch (result.code) {
    case "invalid":
      return { status: "error", message: "Please correct the highlighted fields.", fieldErrors: result.fieldErrors, values };
    case "rate_limited":
      return { status: "error", message: "You've sent several enquiries recently. Please wait a while, or call us directly.", values };
    default:
      return { status: "error", message: "We couldn't submit your enquiry right now. Please call or WhatsApp us instead.", values };
  }
}
