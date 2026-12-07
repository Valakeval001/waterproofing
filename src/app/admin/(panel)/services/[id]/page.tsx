import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AdminForm, ConfirmButton } from "@/components/admin/AdminForm";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { buttonClasses } from "@/components/ui/Button";
import { getMediaOptions } from "@/lib/admin/helpers";
import { hasRole, requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { deleteService } from "../actions";
import { ServiceForm } from "../ServiceForm";

export const metadata = { title: "Edit service" };

export default async function EditServicePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireRole("EDITOR");
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const db = requireDb();
  const [service, media, groups] = await Promise.all([
    db.service.findUnique({
      where: { id },
      include: { images: { include: { media: true }, orderBy: { sortOrder: "asc" } }, videos: { orderBy: { sortOrder: "asc" } } },
    }),
    getMediaOptions(),
    db.service.findMany({ distinct: ["group"], select: { group: true } }),
  ]);
  if (!service) notFound();

  return (
    <>
      <AdminPageHeader
        title={service.title}
        description={`/services/${service.slug}`}
        actions={
          service.published && (
            <Link href={`/services/${service.slug}`} target="_blank" className={buttonClasses("outline", "sm")}>
              <ExternalLink className="size-4" /> View live
            </Link>
          )
        }
      />
      {created && <p className="mb-6 rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Service created.</p>}
      <ServiceForm service={service} media={media} groups={groups.map((g) => g.group)} />
      {hasRole(user.role, "ADMIN") && (
        <section className="mt-10 rounded-sm border border-red-200 bg-white p-6">
          <h2 className="font-bold text-red-800">Delete service</h2>
          <p className="mt-1 text-sm text-concrete-600">Existing enquiries keep their service name. Consider unpublishing instead.</p>
          <AdminForm action={deleteService} className="mt-4">
            <input type="hidden" name="id" value={service.id} />
            <ConfirmButton message={`Delete "${service.title}" permanently?`}>Delete service</ConfirmButton>
          </AdminForm>
        </section>
      )}
    </>
  );
}
