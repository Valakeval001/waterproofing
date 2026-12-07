import Link from "next/link";
import { ArrowRight, Briefcase, Inbox, MessageSquareQuote, Wrench } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { hasRole, requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { features } from "@/lib/env";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireRole("EDITOR");
  const { denied } = await searchParams;
  const db = requireDb();
  const canSeeLeads = hasRole(user.role, "ADMIN");

  const [newCount, openCount, weekCount, services, projects, testimonials, recent] = await Promise.all([
    canSeeLeads ? db.enquiry.count({ where: { status: "NEW" } }) : 0,
    canSeeLeads ? db.enquiry.count({ where: { status: { in: ["CONTACTED", "IN_PROGRESS"] } } }) : 0,
    canSeeLeads ? db.enquiry.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 864e5) } } }) : 0,
    db.service.count({ where: { published: true } }),
    db.project.count({ where: { published: true } }),
    db.testimonial.count({ where: { published: true } }),
    canSeeLeads
      ? db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, name: true, serviceName: true, status: true, createdAt: true } })
      : [],
  ]);

  const warnings = [
    !features.email && "Email notifications are off: set RESEND_API_KEY, EMAIL_FROM and ENQUIRY_NOTIFY_EMAIL.",
    !features.cloudinary && "Image uploads are off: set the CLOUDINARY_* environment variables.",
  ].filter(Boolean) as string[];

  return (
    <>
      <AdminPageHeader title={`Welcome, ${user.name.split(" ")[0]}`} description="Overview of enquiries and published content." />

      {denied && <p className="mb-6 rounded-sm border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">You don&apos;t have permission to access that section.</p>}
      {warnings.map((w) => (
        <p key={w} className="mb-3 rounded-sm border border-concrete-300 bg-white p-4 text-sm text-concrete-700">
          ⚠ {w}
        </p>
      ))}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {canSeeLeads && <Stat href="/admin/enquiries?status=NEW" Icon={Inbox} label="New enquiries" value={newCount} sub={`${openCount} open · ${weekCount} this week`} highlight={newCount > 0} />}
        <Stat href="/admin/services" Icon={Wrench} label="Published services" value={services} />
        <Stat href="/admin/projects" Icon={Briefcase} label="Published projects" value={projects} />
        <Stat href="/admin/testimonials" Icon={MessageSquareQuote} label="Published testimonials" value={testimonials} />
      </div>

      {canSeeLeads && (
        <section className="mt-8 rounded-sm border border-concrete-200 bg-white">
          <div className="flex items-center justify-between border-b border-concrete-200 px-6 py-4">
            <h2 className="font-bold">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="flex items-center gap-1 text-sm font-semibold text-navy-700 hover:underline">
              View all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="p-6 text-sm text-concrete-500">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-concrete-200">
              {recent.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries/${e.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-3.5 hover:bg-concrete-50">
                    <span className="min-w-40 flex-1 font-semibold text-ink">{e.name}</span>
                    <span className="text-sm text-concrete-600">{e.serviceName ?? "General"}</span>
                    <span className="text-sm text-concrete-500">{formatDate(e.createdAt)}</span>
                    <StatusBadge status={e.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

function Stat({ href, Icon, label, value, sub, highlight }: { href: string; Icon: typeof Inbox; label: string; value: number; sub?: string; highlight?: boolean }) {
  return (
    <Link href={href} className={`rounded-sm border bg-white p-6 transition hover:shadow-card ${highlight ? "border-amber-400" : "border-concrete-200"}`}>
      <Icon className="size-5 text-amber-600" />
      <p className="mt-4 font-display text-3xl font-extrabold text-ink">{value}</p>
      <p className="text-sm font-semibold text-concrete-600">{label}</p>
      {sub && <p className="mt-1 text-xs text-concrete-500">{sub}</p>}
    </Link>
  );
}
