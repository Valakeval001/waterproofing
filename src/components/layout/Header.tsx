"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { Logo } from "./Logo";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { buttonClasses } from "@/components/ui/Button";
import { cn, telHref, whatsappHref } from "@/lib/utils";

export interface NavService {
  slug: string;
  title: string;
  group: string;
}

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services", mega: true },
  { href: "/projects", label: "Projects" },
  { href: "/industries", label: "Industries" },
  { href: "/why-choose-us", label: "Why Choose Us" },
  { href: "/contact", label: "Contact" },
] as const;

function groupServices(services: NavService[]) {
  const groups = new Map<string, NavService[]>();
  for (const s of services) groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
  return [...groups.entries()];
}

export function Header({ services, phone, whatsapp }: { services: NavService[]; phone: string; whatsapp: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const megaId = useId();

  // Transparent header only on top of the homepage hero.
  const overlay = pathname === "/" && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation.
  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const openMega = () => {
    clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 140);
  };
  const grouped = groupServices(services);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300",
        overlay ? "border-b border-white/10 bg-transparent" : "border-b border-concrete-200 bg-white/95 shadow-[0_1px_0_rgb(0_0_0/0.02)] backdrop-blur-md",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-sm focus:bg-amber-500 focus:px-4 focus:py-2 focus:font-bold focus:text-navy-950">
        Skip to content
      </a>
      <div className="container-page flex h-[72px] items-center justify-between gap-6 lg:h-20">
        <Link href="/" aria-label="Vala Waterproofing — home" className="shrink-0">
          <Logo tone={overlay ? "light" : "dark"} />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {NAV.map((item) =>
              "mega" in item ? (
                <li key={item.href} className="relative" onMouseEnter={openMega} onMouseLeave={scheduleClose}>
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      className={navLinkClass(isActive(item.href), overlay)}
                      aria-current={isActive(item.href) ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      aria-expanded={megaOpen}
                      aria-controls={megaId}
                      aria-label="Show services menu"
                      onClick={() => setMegaOpen((o) => !o)}
                      className={cn("-ml-1 flex size-8 items-center justify-center rounded-sm transition", overlay ? "text-white/80 hover:text-white" : "text-concrete-500 hover:text-navy-900")}
                    >
                      <ChevronDown className={cn("size-4 transition-transform", megaOpen && "rotate-180")} />
                    </button>
                  </div>
                  <AnimatePresence>
                    {megaOpen && (
                      <motion.div
                        id={megaId}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="fixed inset-x-0 top-20 border-y border-concrete-200 bg-white shadow-lift"
                      >
                        <div className="container-page grid grid-cols-12 gap-10 py-10">
                          <div className="col-span-3 border-r border-concrete-200 pr-8">
                            <p className="eyebrow mb-4">Services</p>
                            <p className="font-display text-xl font-bold leading-snug text-ink">
                              Waterproofing and roofing systems, selected for your structure.
                            </p>
                            <Link href="/services" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-navy-900 hover:text-amber-700">
                              View all services <ArrowRight className="size-4" />
                            </Link>
                          </div>
                          <div className={cn("col-span-9 grid gap-6", grouped.length >= 4 ? "grid-cols-4" : "grid-cols-3 gap-8")}>
                            {grouped.map(([group, items]) => (
                              <div key={group}>
                                <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">{group}</p>
                                <ul className="space-y-1">
                                  {items.map((s) => (
                                    <li key={s.slug}>
                                      <Link
                                        href={`/services/${s.slug}`}
                                        className="group flex items-center justify-between rounded-sm px-2 py-2 -mx-2 text-[15px] font-semibold text-ink transition hover:bg-concrete-50 hover:text-navy-700"
                                      >
                                        {s.title}
                                        <ArrowRight className="size-3.5 -translate-x-1 text-amber-600 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} className={navLinkClass(isActive(item.href), overlay)} aria-current={isActive(item.href) ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={telHref(phone)}
            className={cn("hidden items-center gap-2 text-sm font-bold xl:inline-flex", overlay ? "text-white" : "text-navy-900")}
          >
            <Phone className="size-4 text-amber-500" />
            {phone}
          </a>
          <Link href="/contact#enquiry" className={buttonClasses("primary", "md", "ml-3 hidden sm:inline-flex")}>
            Get a Quote
          </Link>
          <button
            type="button"
            className={cn("inline-flex size-11 items-center justify-center rounded-sm lg:hidden", overlay ? "text-white" : "text-navy-900")}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto bg-white lg:hidden"
          >
            <nav aria-label="Mobile" className="container-page flex min-h-full flex-col py-6">
              <ul className="divide-y divide-concrete-200 border-y border-concrete-200">
                {NAV.map((item) => (
                  <li key={item.href}>
                    {"mega" in item ? (
                      <MobileServices services={grouped} active={isActive(item.href)} />
                    ) : (
                      <Link
                        href={item.href}
                        className={cn("flex items-center justify-between py-4 font-display text-lg font-bold", isActive(item.href) ? "text-amber-700" : "text-ink")}
                        aria-current={isActive(item.href) ? "page" : undefined}
                      >
                        {item.label}
                        <ArrowRight className="size-4 text-concrete-400" />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-auto grid gap-3 pt-8">
                <Link href="/contact#enquiry" className={buttonClasses("primary", "lg", "w-full")}>
                  Get a Quote
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <a href={telHref(phone)} className={buttonClasses("outline", "lg", "w-full")}>
                    <Phone className="size-4" /> Call
                  </a>
                  <a href={whatsappHref(whatsapp)} target="_blank" rel="noopener noreferrer" className={buttonClasses("outline", "lg", "w-full")}>
                    <WhatsAppIcon className="size-4" /> WhatsApp
                  </a>
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function navLinkClass(active: boolean, overlay: boolean) {
  return cn(
    "relative rounded-sm px-2.5 py-2 text-[14.5px] font-semibold transition-colors xl:px-3",
    "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-amber-500 after:transition-transform hover:after:scale-x-100",
    active && "after:scale-x-100",
    overlay ? "text-white/90 hover:text-white" : active ? "text-navy-900" : "text-concrete-700 hover:text-navy-900",
  );
}

function MobileServices({ services, active }: { services: [string, NavService[]][]; active: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex items-center justify-between">
        <Link href="/services" className={cn("flex-1 py-4 font-display text-lg font-bold", active ? "text-amber-700" : "text-ink")}>
          Services
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Toggle services list"
          className="flex size-11 items-center justify-center text-navy-900"
        >
          <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} />
        </button>
      </div>
      {open && (
        <div className="space-y-5 pb-5">
          {services.map(([group, items]) => (
            <div key={group}>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">{group}</p>
              <ul className="space-y-1 border-l-2 border-amber-500 pl-4">
                {items.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="block py-1.5 text-[15px] font-semibold text-concrete-700">
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
