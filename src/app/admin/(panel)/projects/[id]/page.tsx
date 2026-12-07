import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AdminForm, ConfirmButton } from "@/components/admin/AdminForm";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { buttonClasses } from "@/components/ui/Button";
import { hasRole, requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { deleteProject } from "../actions";
import { getProjectFormOptions } from "../data";
import { ProjectForm } from "../ProjectForm";

export const metadata = { title: "Edit project" };

export default async function EditProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireRole("EDITOR");
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const [project, options] = await Promise.all([
    requireDb().project.findUnique({ where: { id }, include: { images: true, services: { select: { id: true } }, categories: { select: { categoryId: true } } } }),
    getProjectFormOptions(),
  ]);
  if (!project) notFound();

  return (
    <>
      <AdminPageHeader
        title={project.title}
        description={`/projects/${project.slug}`}
        actions={
          project.published && (
            <Link href={`/projects/${project.slug}`} target="_blank" className={buttonClasses("outline", "sm")}>
              <ExternalLink className="size-4" /> View live
            </Link>
          )
        }
      />
      {created && <p className="mb-6 rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Project created.</p>}
      <ProjectForm project={project} {...options} />
      {hasRole(user.role, "ADMIN") && (
        <section className="mt-10 rounded-sm border border-red-200 bg-white p-6">
          <h2 className="font-bold text-red-800">Delete project</h2>
          <AdminForm action={deleteProject} className="mt-4">
            <input type="hidden" name="id" value={project.id} />
            <ConfirmButton message={`Delete "${project.title}" permanently?`}>Delete project</ConfirmButton>
          </AdminForm>
        </section>
      )}
    </>
  );
}
