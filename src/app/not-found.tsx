import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Page not found", robots: { index: false } };

const LINKS = [
  { href: "/services", label: "Our services" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About Vala" },
  { href: "/contact", label: "Contact us" },
];

export default function NotFound() {
  return (
    <main className="bg-blueprint relative flex min-h-svh flex-col bg-navy-950 text-white">
      <div className="container-page py-8">
        <Link href="/" aria-label="Vala Waterproofing — home">
          <Logo tone="light" />
        </Link>
      </div>
      <div className="container-page flex flex-1 flex-col justify-center pb-24">
        <p className="font-display text-[7rem] font-extrabold leading-none text-amber-500 sm:text-[10rem]">404</p>
        <h1 className="mt-4 max-w-xl text-3xl font-extrabold text-white sm:text-4xl">This page has sprung a leak.</h1>
        <p className="mt-4 max-w-lg text-lg text-white/70">The page you were looking for doesn&apos;t exist or has moved. Try one of these instead:</p>
        <ul className="mt-8 grid max-w-xl gap-px overflow-hidden rounded-sm bg-white/10 sm:grid-cols-2">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="group flex items-center justify-between bg-navy-950 px-5 py-4 font-semibold text-white transition hover:bg-navy-900">
                {l.label} <ArrowRight className="size-4 text-amber-500 transition group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <ButtonLink href="/">Back to homepage</ButtonLink>
        </div>
      </div>
    </main>
  );
}
