import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminForm, ConfirmButton } from "@/components/admin/AdminForm";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { hasRole, requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { deleteTestimonial } from "../actions";
import { TestimonialForm } from "../TestimonialForm";

export const metadata = { title: "Edit testimonial" };

export default async function EditTestimonialPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("EDITOR");
  const { id } = await params;
  const db = requireDb();
  const [testimonial, projects] = await Promise.all([
    db.testimonial.findUnique({ where: { id } }),
    db.project.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  if (!testimonial) notFound();

  return (
    <>
      <Link href="/admin/testimonials" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-concrete-600 hover:text-ink">
        <ArrowLeft className="size-4" /> All testimonials
      </Link>
      <AdminPageHeader title={`Testimonial: ${testimonial.clientName}`} />
      <section className="rounded-sm border border-concrete-200 bg-white p-6 sm:p-8">
        <TestimonialForm testimonial={testimonial} projects={projects} />
      </section>
      {hasRole(user.role, "ADMIN") && (
        <AdminForm action={deleteTestimonial} className="mt-6">
          <input type="hidden" name="id" value={testimonial.id} />
          <ConfirmButton message="Delete this testimonial permanently?">Delete testimonial</ConfirmButton>
        </AdminForm>
      )}
    </>
  );
}
