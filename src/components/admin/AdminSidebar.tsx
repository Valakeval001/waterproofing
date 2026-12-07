"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Briefcase, Building2, ExternalLink, FileText, Images, Inbox, LayoutDashboard, Menu, MessageSquareQuote, Search, UserCog, Users, Wrench, X } from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";
import { cn } from "@/lib/utils";

type Role = "OWNER" | "ADMIN" | "EDITOR";
const RANK: Record<Role, number> = { EDITOR: 1, ADMIN: 2, OWNER: 3 };

const NAV: { href: string; label: string; Icon: typeof Inbox; role: Role }[] = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, role: "EDITOR" },
  { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox, role: "ADMIN" },
  { href: "/admin/services", label: "Services", Icon: Wrench, role: "EDITOR" },
  { href: "/admin/projects", label: "Projects", Icon: Briefcase, role: "EDITOR" },
  { href: "/admin/clients", label: "Clients", Icon: Building2, role: "EDITOR" },
  { href: "/admin/testimonials", label: "Testimonials", Icon: MessageSquareQuote, role: "EDITOR" },
  { href: "/admin/media", label: "Media", Icon: Images, role: "EDITOR" },
  { href: "/admin/content", label: "Website content", Icon: FileText, role: "ADMIN" },
  { href: "/admin/seo", label: "SEO", Icon: Search, role: "ADMIN" },
  { href: "/admin/users", label: "Users", Icon: Users, role: "OWNER" },
  { href: "/admin/account", label: "My account", Icon: UserCog, role: "EDITOR" },
];

export function AdminSidebar({ role, newEnquiries }: { role: Role; newEnquiries: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const items = NAV.filter((n) => RANK[role] >= RANK[n.role]);

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1 p-3">
      {items.map(({ href, label, Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-semibold transition",
              active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className={cn("size-4", active && "text-amber-500")} />
            <span className="flex-1">{label}</span>
            {href === "/admin/enquiries" && newEnquiries > 0 && (
              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-navy-950">{newEnquiries}</span>
            )}
          </Link>
        );
      })}
      <div className="mt-auto border-t border-white/10 pt-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-semibold text-white/65 hover:text-white">
          <ExternalLink className="size-4" /> View website
        </Link>
      </div>
    </nav>
  );

  return (
    <>
      <div className="flex h-14 items-center justify-between bg-navy-950 px-4 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-display font-extrabold tracking-[0.12em] text-white">
          <LogoMark className="size-7" /> VALA ADMIN
        </Link>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Toggle navigation" className="p-2 text-white">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && <div className="flex flex-col bg-navy-950 lg:hidden">{nav}</div>}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col bg-navy-950 lg:flex">
        <Link href="/admin" className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5 font-display font-extrabold tracking-[0.12em] text-white">
          <LogoMark className="size-8" /> VALA ADMIN
        </Link>
        {nav}
      </aside>
    </>
  );
}
