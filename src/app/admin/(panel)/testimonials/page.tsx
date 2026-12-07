import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { PublishedBadge } from "@/components/admin/StatusBadge";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { TestimonialForm } from "./TestimonialForm";

export const metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  await requireRole("EDITOR");
  const db = requireDb();
  const [testimonials, projects] = await Promise.all([
    db.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    db.project.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);

  return (
    <>
      <AdminPageHeader title="Testimonials" description="Genuine client feedback only. The testimonials section is hidden on the website until at least one is published." />
      <ul className="mb-8 divide-y divide-concrete-200 overflow-hidden rounded-sm border border-concrete-200 bg-white">
        {testimonials.map((t) => (
          <li key={t.id} className="relative flex items-start gap-4 px-6 py-4 hover:bg-concrete-50">
            <div className="min-w-0 flex-1">
              <Link href={`/admin/testimonials/${t.id}`} className="font-semibold text-ink after:absolute after:inset-0 hover:underline">
                {t.clientName}
                {t.company && <span className="font-normal text-concrete-500"> · {t.company}</span>}
              </Link>
              <p className="mt-1 line-clamp-2 text-sm text-concrete-600">“{t.quote}”</p>
            </div>
            <PublishedBadge published={t.published} />
          </li>
        ))}
        {testimonials.length === 0 && <li className="p-10 text-center text-sm text-concrete-500">No testimonials yet.</li>}
      </ul>
      <section className="rounded-sm border border-concrete-200 bg-white p-6 sm:p-8">
        <h2 className="mb-6 text-lg font-bold">Add testimonial</h2>
        <TestimonialForm projects={projects} />
      </section>
    </>
  );
}
