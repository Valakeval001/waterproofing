import Link from "next/link";
import { Download, Search } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { ENQUIRY_STATUSES } from "@/lib/admin/enquiry-status";
import { enquiryWhere, type EnquiryFilters } from "@/lib/admin/enquiry-query";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Enquiries" };
const PAGE_SIZE = 25;

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<EnquiryFilters & { page?: string }> }) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const db = requireDb();
  const where = enquiryWhere(params);

  const [total, enquiries, serviceNames] = await Promise.all([
    db.enquiry.count({ where }),
    db.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, name: true, phone: true, email: true, location: true, serviceName: true, status: true, createdAt: true },
    }),
    db.enquiry.findMany({ where: { serviceName: { not: null } }, distinct: ["serviceName"], select: { serviceName: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (overrides: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, ...overrides })) if (v !== undefined && v !== "") sp.set(k, String(v));
    return sp.toString();
  };

  return (
    <>
      <AdminPageHeader
        title="Enquiries"
        description={`${total} ${total === 1 ? "enquiry" : "enquiries"} match the current filters.`}
        actions={
          <a href={`/admin/enquiries/export?${qs({ page: undefined })}`} className={buttonClasses("outline", "sm")}>
            <Download className="size-4" /> Export CSV
          </a>
        }
      />

      <form method="get" className="mb-6 grid gap-3 rounded-sm border border-concrete-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-concrete-400" />
          <input name="q" defaultValue={params.q} placeholder="Search name, phone, email, message" aria-label="Search" className="field-input pl-9" />
        </div>
        <select name="status" defaultValue={params.status ?? ""} aria-label="Status" className="field-input appearance-auto">
          <option value="">All statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="service" defaultValue={params.service ?? ""} aria-label="Service" className="field-input appearance-auto">
          <option value="">All services</option>
          <option value="general">General enquiry</option>
          {serviceNames.map((s) => (
            <option key={s.serviceName} value={s.serviceName!}>
              {s.serviceName}
            </option>
          ))}
        </select>
        <div className="flex gap-2 lg:col-span-2">
          <input type="date" name="from" defaultValue={params.from} aria-label="From date" className="field-input" />
          <input type="date" name="to" defaultValue={params.to} aria-label="To date" className="field-input" />
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <button type="submit" className={buttonClasses("dark", "sm")}>
            Apply filters
          </button>
          <Link href="/admin/enquiries" className={buttonClasses("ghost", "sm")}>
            Reset
          </Link>
        </div>
      </form>

      <div className="overflow-hidden rounded-sm border border-concrete-200 bg-white">
        {enquiries.length === 0 ? (
          <p className="p-10 text-center text-sm text-concrete-500">No enquiries found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="hidden border-b border-concrete-200 bg-concrete-50 text-xs uppercase tracking-wider text-concrete-500 md:table-header-group">
              <tr>
                <th className="px-5 py-3 font-semibold">Received</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Service</th>
                <th className="px-5 py-3 font-semibold">Location</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-concrete-200">
              {enquiries.map((e) => (
                <tr key={e.id} className="relative block hover:bg-concrete-50 md:table-row">
                  <td className="block px-5 pt-4 text-xs text-concrete-500 md:table-cell md:py-3.5 md:text-sm">{formatDate(e.createdAt, true)}</td>
                  <td className="block px-5 md:table-cell md:py-3.5">
                    <Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-ink after:absolute after:inset-0 hover:underline">
                      {e.name}
                    </Link>
                    <span className="block text-xs text-concrete-500">{e.phone}</span>
                  </td>
                  <td className="block px-5 md:table-cell md:py-3.5">{e.serviceName ?? <span className="text-concrete-500">General</span>}</td>
                  <td className="hidden px-5 md:table-cell md:py-3.5">{e.location ?? "—"}</td>
                  <td className="block px-5 pb-4 pt-1 md:table-cell md:py-3.5">
                    <StatusBadge status={e.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
          <span className="text-concrete-500">
            Page {page} of {pages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`/admin/enquiries?${qs({ page: page - 1 })}`} className={buttonClasses("outline", "sm")}>
                Previous
              </Link>
            )}
            {page < pages && (
              <Link href={`/admin/enquiries?${qs({ page: page + 1 })}`} className={buttonClasses("outline", "sm")}>
                Next
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
