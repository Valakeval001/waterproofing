import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { PublishedBadge } from "@/components/admin/StatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";

export const metadata = { title: "Services" };

export default async function AdminServicesPage() {
  await requireRole("EDITOR");
  const services = await requireDb().service.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    select: { id: true, title: true, slug: true, group: true, published: true, heroImage: { select: { url: true } }, _count: { select: { enquiries: true } } },
  });

  return (
    <>
      <AdminPageHeader
        title="Services"
        description="Services shown in navigation, the services page and the enquiry form."
        actions={
          <Link href="/admin/services/new" className={buttonClasses("primary", "sm")}>
            <Plus className="size-4" /> New service
          </Link>
        }
      />
      <ul className="divide-y divide-concrete-200 overflow-hidden rounded-sm border border-concrete-200 bg-white">
        {services.map((s) => (
          <li key={s.id} className="relative flex items-center gap-4 px-4 py-3 hover:bg-concrete-50 sm:px-6">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-xs bg-concrete-200">
              {s.heroImage && <Image src={s.heroImage.url} alt="" fill sizes="56px" className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/services/${s.id}`} className="font-semibold text-ink after:absolute after:inset-0 hover:underline">
                {s.title}
              </Link>
              <p className="truncate text-xs text-concrete-500">
                {s.group} · /services/{s.slug} · {s._count.enquiries} enquiries
              </p>
            </div>
            <PublishedBadge published={s.published} />
          </li>
        ))}
        {services.length === 0 && <li className="p-10 text-center text-sm text-concrete-500">No services yet.</li>}
      </ul>
    </>
  );
}
