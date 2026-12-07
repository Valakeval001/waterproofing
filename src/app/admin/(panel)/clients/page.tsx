import Image from "next/image";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { getMediaOptions } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { ClientForm } from "./ClientForm";

export const metadata = { title: "Clients" };

export default async function ClientsPage() {
  await requireRole("EDITOR");
  const [clients, media] = await Promise.all([
    requireDb().client.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { logo: { select: { url: true } }, _count: { select: { projects: true } } },
    }),
    getMediaOptions(),
  ]);

  return (
    <>
      <AdminPageHeader title="Clients" description="Companies linked to projects. Shown on project cards, detail pages and the homepage portfolio section." />
      <ul className="mb-8 divide-y divide-concrete-200 overflow-hidden rounded-sm border border-concrete-200 bg-white">
        {clients.map((c) => (
          <li key={c.id} className="relative flex items-center gap-4 px-4 py-3 hover:bg-concrete-50 sm:px-6">
            <div className="relative flex h-10 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-concrete-100 text-[10px] font-semibold text-concrete-500">
              {c.logo ? <Image src={c.logo.url} alt="" fill sizes="96px" className="object-contain p-1" /> : "No logo"}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/clients/${c.id}`} className="font-semibold text-ink after:absolute after:inset-0 hover:underline">
                {c.name}
              </Link>
              <p className="truncate text-xs text-concrete-500">
                {c._count.projects} {c._count.projects === 1 ? "project" : "projects"}
                {c.website ? ` · ${c.website}` : ""}
              </p>
            </div>
          </li>
        ))}
        {clients.length === 0 && <li className="p-10 text-center text-sm text-concrete-500">No clients yet.</li>}
      </ul>
      <h2 className="mb-4 text-lg font-bold">Add client</h2>
      <ClientForm media={media} />
    </>
  );
}
