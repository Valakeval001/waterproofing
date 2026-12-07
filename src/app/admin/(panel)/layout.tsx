import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { logoutAction } from "../(auth)/login/actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Vala Admin" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("EDITOR");
  const newEnquiries = user.role === "EDITOR" ? 0 : await requireDb().enquiry.count({ where: { status: "NEW" } });

  return (
    <div className="min-h-svh bg-concrete-50 lg:flex">
      <AdminSidebar role={user.role} newEnquiries={newEnquiries} />
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-end gap-4 border-b border-concrete-200 bg-white px-4 sm:px-8">
          <div className="text-right text-sm leading-tight">
            <p className="font-semibold text-ink">{user.name}</p>
            <p className="text-xs text-concrete-500">{user.role.toLowerCase()}</p>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="flex items-center gap-1.5 rounded-sm border border-concrete-200 px-3 py-2 text-sm font-semibold text-ink hover:bg-concrete-50">
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </header>
        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
