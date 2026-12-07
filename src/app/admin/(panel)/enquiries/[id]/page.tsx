import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { AdminForm, ConfirmButton, SubmitButton } from "@/components/admin/AdminForm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { ENQUIRY_STATUSES } from "@/lib/admin/enquiry-status";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { formatDate, telHref, whatsappHref } from "@/lib/utils";
import { addEnquiryNote, deleteEnquiry, updateEnquiryStatus } from "../actions";

export const metadata = { title: "Enquiry" };

export default async function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("ADMIN");
  const { id } = await params;
  const enquiry = await requireDb().enquiry.findUnique({
    where: { id },
    include: { notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } }, service: { select: { slug: true } } },
  });
  if (!enquiry) notFound();
  const waNumber = enquiry.phone.replace(/\D/g, "").replace(/^0/, "");
  const wa = waNumber.length === 10 ? `91${waNumber}` : waNumber;

  return (
    <>
      <Link href="/admin/enquiries" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-concrete-600 hover:text-ink">
        <ArrowLeft className="size-4" /> All enquiries
      </Link>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-sm border border-concrete-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold">{enquiry.name}</h1>
                <p className="mt-1 text-sm text-concrete-500">
                  Received {formatDate(enquiry.createdAt, true)} · via {enquiry.source}
                </p>
              </div>
              <StatusBadge status={enquiry.status} />
            </div>
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Phone className="size-4 text-amber-600" />
                <a href={telHref(enquiry.phone)} className="font-semibold text-navy-700 hover:underline">
                  {enquiry.phone}
                </a>
                <a href={whatsappHref(wa)} target="_blank" rel="noopener noreferrer" aria-label="Open WhatsApp chat" className="text-[#128C7E]">
                  <WhatsAppIcon className="size-4" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="size-4 text-amber-600" />
                <a href={`mailto:${enquiry.email}`} className="break-all font-semibold text-navy-700 hover:underline">
                  {enquiry.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-amber-600" />
                <span>{enquiry.location ?? "Location not provided"}</span>
              </div>
              <div>
                <dt className="sr-only">Service</dt>
                <dd>
                  <span className="text-concrete-500">Service: </span>
                  <span className="font-semibold">{enquiry.serviceName ?? "General enquiry"}</span>
                </dd>
              </div>
            </dl>
            <h2 className="mt-8 text-sm font-bold uppercase tracking-wider text-concrete-500">Project requirement</h2>
            <p className="mt-2 whitespace-pre-wrap rounded-sm bg-concrete-50 p-4 text-[15px] leading-relaxed text-ink">{enquiry.message}</p>
          </section>

          <section className="rounded-sm border border-concrete-200 bg-white p-6 sm:p-8">
            <h2 className="text-lg font-bold">Internal notes</h2>
            <AdminForm action={addEnquiryNote} resetOnSuccess className="mt-4">
              <input type="hidden" name="enquiryId" value={enquiry.id} />
              <label htmlFor="body" className="sr-only">
                New note
              </label>
              <textarea id="body" name="body" rows={3} maxLength={2000} required placeholder="Add a note (call outcome, site visit date, quotation sent…)" className="field-input" />
              <div className="mt-3">
                <SubmitButton variant="dark">Add note</SubmitButton>
              </div>
            </AdminForm>
            {enquiry.notes.length > 0 && (
              <ol className="mt-6 space-y-4 border-l-2 border-concrete-200 pl-5">
                {enquiry.notes.map((n) => (
                  <li key={n.id}>
                    <p className="text-xs text-concrete-500">
                      <span className="font-semibold text-concrete-700">{n.author?.name ?? "Deleted user"}</span> · {formatDate(n.createdAt, true)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{n.body}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-sm border border-concrete-200 bg-white p-6">
            <h2 className="font-bold">Update status</h2>
            <AdminForm action={updateEnquiryStatus} className="mt-4 space-y-3">
              <input type="hidden" name="id" value={enquiry.id} />
              <label htmlFor="status" className="sr-only">
                Status
              </label>
              <select id="status" name="status" defaultValue={enquiry.status} className="field-input appearance-auto">
                {ENQUIRY_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <SubmitButton className="w-full">Save status</SubmitButton>
            </AdminForm>
          </section>
          <section className="rounded-sm border border-red-200 bg-white p-6">
            <h2 className="font-bold text-red-800">Delete enquiry</h2>
            <p className="mt-1 text-sm text-concrete-600">Permanently removes this enquiry and its notes (e.g. spam or a data deletion request).</p>
            <AdminForm action={deleteEnquiry} className="mt-4">
              <input type="hidden" name="id" value={enquiry.id} />
              <ConfirmButton message="Delete this enquiry permanently?">Delete enquiry</ConfirmButton>
            </AdminForm>
          </section>
        </aside>
      </div>
    </>
  );
}
