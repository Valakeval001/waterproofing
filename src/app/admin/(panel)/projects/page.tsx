import Image from "next/image";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { AdminForm, ConfirmButton, SubmitButton } from "@/components/admin/AdminForm";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { PublishedBadge } from "@/components/admin/StatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { hasRole, requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { createCategory, deleteCategory } from "./actions";

export const metadata = { title: "Projects" };

export default async function AdminProjectsPage() {
  const user = await requireRole("EDITOR");
  const db = requireDb();
  const [projects, categories] = await Promise.all([
    db.project.findMany({
      orderBy: [{ published: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      select: { id: true, title: true, slug: true, published: true, featured: true, client: { select: { name: true } }, categories: { select: { category: { select: { name: true } } } }, coverImage: { select: { url: true } }, _count: { select: { images: true } } },
    }),
    db.projectCategory.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { projects: true } } } }),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description="Portfolio entries. Drafts are not visible on the website."
        actions={
          <Link href="/admin/projects/new" className={buttonClasses("primary", "sm")}>
            <Plus className="size-4" /> New project
          </Link>
        }
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <ul className="divide-y divide-concrete-200 overflow-hidden rounded-sm border border-concrete-200 bg-white xl:col-span-2">
          {projects.map((p) => (
            <li key={p.id} className="relative flex items-center gap-4 px-4 py-3 hover:bg-concrete-50 sm:px-6">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xs bg-concrete-200">
                {p.coverImage && <Image src={p.coverImage.url} alt="" fill sizes="56px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/projects/${p.id}`} className="font-semibold text-ink after:absolute after:inset-0 hover:underline">
                  {p.title}
                </Link>
                <p className="truncate text-xs text-concrete-500">
                  {[p.client?.name, p.categories.map((c) => c.category.name).join(", ") || "No category"].filter(Boolean).join(" · ")} · {p._count.images} photos
                </p>
              </div>
              {p.featured && <Star className="size-4 fill-amber-500 text-amber-500" aria-label="Featured" />}
              <PublishedBadge published={p.published} />
            </li>
          ))}
          {projects.length === 0 && <li className="p-10 text-center text-sm text-concrete-500">No projects yet.</li>}
        </ul>

        <section className="h-fit rounded-sm border border-concrete-200 bg-white p-6">
          <h2 className="font-bold">Categories</h2>
          <p className="mt-1 text-xs text-concrete-500">Used for the portfolio filter.</p>
          <ul className="mt-4 divide-y divide-concrete-200 text-sm">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {c.name} <span className="text-concrete-500">({c._count.projects})</span>
                </span>
                {hasRole(user.role, "ADMIN") && c._count.projects === 0 && (
                  <AdminForm action={deleteCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message={`Delete category "${c.name}"?`} variant="ghost">
                      Delete
                    </ConfirmButton>
                  </AdminForm>
                )}
              </li>
            ))}
          </ul>
          <AdminForm action={createCategory} resetOnSuccess className="mt-4">
            <label htmlFor="cat-name" className="field-label">
              New category
            </label>
            <div className="flex gap-2">
              <input id="cat-name" name="name" required maxLength={40} className="field-input" />
              <SubmitButton variant="dark">Add</SubmitButton>
            </div>
          </AdminForm>
        </section>
      </div>
    </>
  );
}
