import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminForm, ConfirmButton } from "@/components/admin/AdminForm";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { PublishedBadge } from "@/components/admin/StatusBadge";
import { getMediaOptions } from "@/lib/admin/helpers";
import { hasRole, requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { deleteClient } from "../actions";
import { ClientForm } from "../ClientForm";

export const metadata = { title: "Edit client" };

export default async function EditClientPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireRole("EDITOR");
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const [client, media] = await Promise.all([
    requireDb().client.findUnique({
      where: { id },
      include: { projects: { select: { id: true, title: true, published: true }, orderBy: { title: "asc" } } },
    }),
    getMediaOptions(),
  ]);
  if (!client) notFound();

  return (
    <>
      <Link href="/admin/clients" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-concrete-600 hover:text-ink">
        <ArrowLeft className="size-4" /> All clients
      </Link>
      <AdminPageHeader title={client.name} />
      {created && <p className="mb-6 rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Client created.</p>}

      <section className="mb-6 rounded-sm border border-concrete-200 bg-white p-6">
        <h2 className="font-bold">Projects</h2>
        {client.projects.length === 0 ? (
          <p className="mt-2 text-sm text-concrete-500">
            None yet. Link projects from <Link href="/admin/projects" className="font-semibold underline">Projects</Link>.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-concrete-200 text-sm">
            {client.projects.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2">
                <Link href={`/admin/projects/${p.id}`} className="font-semibold text-navy-700 hover:underline">
                  {p.title}
                </Link>
                <PublishedBadge published={p.published} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <ClientForm client={client} media={media} />

      {hasRole(user.role, "ADMIN") && (
        <section className="mt-10 rounded-sm border border-red-200 bg-white p-6">
          <h2 className="font-bold text-red-800">Delete client</h2>
          <p className="mt-1 text-sm text-concrete-600">Linked projects are kept but will no longer show a company name.</p>
          <AdminForm action={deleteClient} className="mt-4">
            <input type="hidden" name="id" value={client.id} />
            <ConfirmButton message={`Delete "${client.name}"?`}>Delete client</ConfirmButton>
          </AdminForm>
        </section>
      )}
    </>
  );
}
