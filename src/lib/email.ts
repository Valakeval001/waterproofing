import "server-only";
import { Resend } from "resend";
import { env, features } from "@/lib/env";
import { logger } from "@/lib/logger";
import { absoluteUrl } from "@/lib/utils";

let client: Resend | null = null;
function resend(): Resend | null {
  if (!features.email) return null;
  return (client ??= new Resend(env.RESEND_API_KEY));
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

interface EnquiryEmailData {
  id: string | null;
  name: string;
  email: string;
  phone: string;
  location?: string;
  serviceName?: string | null;
  message: string;
}

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f7f6f3;font-family:Arial,Helvetica,sans-serif;color:#121826">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border:1px solid #e3e0d9">
<tr><td style="background:#0b1c3f;padding:20px 28px;border-bottom:4px solid #ffb703;color:#fff;font-weight:800;letter-spacing:3px;font-size:18px">VALA <span style="font-weight:600;font-size:11px;letter-spacing:3px;color:#b0c0de">WATERPROOFING</span></td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(title)}</h1>${body}</td></tr>
</table></td></tr></table></body></html>`;
}

function row(label: string, value?: string | null) {
  if (!value) return "";
  return `<tr><td style="padding:8px 12px 8px 0;color:#5d5950;font-size:13px;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td><td style="padding:8px 0;font-size:14px">${escapeHtml(value).replace(/\n/g, "<br>")}</td></tr>`;
}

/** Notify staff about a new enquiry. Never throws. */
export async function sendEnquiryNotification(e: EnquiryEmailData): Promise<boolean> {
  const r = resend();
  const to = env.ENQUIRY_NOTIFY_EMAIL?.split(",").map((s) => s.trim()).filter(Boolean);
  if (!r || !to?.length) {
    logger.warn("email:notification skipped (Resend or ENQUIRY_NOTIFY_EMAIL not configured)");
    return false;
  }
  const adminLink = e.id ? `<p style="margin-top:24px"><a href="${absoluteUrl(`/admin/enquiries/${e.id}`)}" style="background:#ffb703;color:#06112a;padding:10px 16px;text-decoration:none;font-weight:bold">Open in admin</a></p>` : "";
  try {
    const { error } = await r.emails.send({
      from: env.EMAIL_FROM!,
      to,
      replyTo: e.email,
      subject: `New enquiry: ${e.serviceName ?? "General"} — ${e.name}`,
      html: layout(
        "New website enquiry",
        `<table role="presentation" cellpadding="0" cellspacing="0">${row("Name", e.name)}${row("Phone", e.phone)}${row("Email", e.email)}${row("Location", e.location)}${row("Service", e.serviceName)}${row("Requirement", e.message)}</table>${adminLink}`,
      ),
    });
    if (error) throw new Error(error.message);
    return true;
  } catch (error) {
    logger.error("email:notification failed", { error });
    return false;
  }
}

/** Acknowledge receipt to the customer. Never throws. */
export async function sendEnquiryAcknowledgement(e: EnquiryEmailData, contact: { phone: string; email: string }): Promise<boolean> {
  const r = resend();
  if (!r) return false;
  try {
    const { error } = await r.emails.send({
      from: env.EMAIL_FROM!,
      to: e.email,
      replyTo: contact.email,
      subject: "We've received your enquiry — Vala Waterproofing",
      html: layout(
        `Thank you, ${e.name}`,
        `<p style="font-size:15px;line-height:1.6">We've received your enquiry${e.serviceName ? ` about <strong>${escapeHtml(e.serviceName)}</strong>` : ""}. A member of our team will contact you shortly to understand your requirement and arrange a site inspection if needed.</p>
<p style="font-size:15px;line-height:1.6">For urgent requirements, call us on <strong>${escapeHtml(contact.phone)}</strong>.</p>
<p style="font-size:13px;color:#5d5950;margin-top:24px;border-top:1px solid #e3e0d9;padding-top:16px">Your message:<br>${escapeHtml(e.message).replace(/\n/g, "<br>")}</p>`,
      ),
    });
    if (error) throw new Error(error.message);
    return true;
  } catch (error) {
    logger.error("email:acknowledgement failed", { error });
    return false;
  }
}
