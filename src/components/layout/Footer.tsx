import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/content/types";
import { telHref, whatsappHref } from "@/lib/utils";
import { Logo } from "./Logo";
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon, YouTubeIcon } from "@/components/ui/Icons";

const COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/projects", label: "Projects" },
  { href: "/industries", label: "Industries" },
  { href: "/why-choose-us", label: "Why Choose Us" },
  { href: "/contact", label: "Contact" },
];

export function Footer({ settings, services }: { settings: SiteSettings; services: { slug: string; title: string }[] }) {
  const { contact, company, social } = settings;
  const socials = [
    { href: social.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    { href: social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: social.youtube, label: "YouTube", Icon: YouTubeIcon },
    { href: whatsappHref(contact.whatsapp), label: "WhatsApp", Icon: WhatsAppIcon },
  ].filter((s): s is { href: string; label: string; Icon: typeof LinkedInIcon } => Boolean(s.href));

  return (
    <footer className="relative bg-navy-950 text-white/65" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="h-1 bg-amber-500" />
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="lg:col-span-4">
          <Link href="/" aria-label="Vala Waterproofing — home">
            <Logo tone="light" />
          </Link>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed">{company.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social media">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-sm border border-white/15 text-white/80 transition hover:border-amber-500 hover:bg-amber-500 hover:text-navy-950"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Services" className="lg:col-span-3">
          <h3 className="mb-5 font-display text-sm font-bold uppercase tracking-[0.14em] text-white">Services</h3>
          <ul className="space-y-2.5 text-[15px]">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="transition hover:text-amber-500">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company" className="lg:col-span-2">
          <h3 className="mb-5 font-display text-sm font-bold uppercase tracking-[0.14em] text-white">Company</h3>
          <ul className="space-y-2.5 text-[15px]">
            {COMPANY_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-amber-500">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h3 className="mb-5 font-display text-sm font-bold uppercase tracking-[0.14em] text-white">Contact</h3>
          <address className="space-y-4 text-[15px] not-italic">
            <p className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-amber-500" />
              <span>
                {contact.street}, {contact.locality}
                <br />
                {contact.city} – {contact.postalCode}
              </span>
            </p>
            <div className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-amber-500" />
              <div className="flex flex-col gap-1">
                {contact.phones.map((p) => (
                  <a key={p} href={telHref(p)} className="transition hover:text-amber-500">
                    {p}
                  </a>
                ))}
              </div>
            </div>
            <p className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-amber-500" />
              <a href={`mailto:${contact.email}`} className="break-all transition hover:text-amber-500">
                {contact.email}
              </a>
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {company.name}. All rights reserved.
          </p>
          <ul className="flex gap-6">
            <li>
              <Link href="/privacy-policy" className="transition hover:text-amber-500">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/sitemap.xml" className="transition hover:text-amber-500">
                Sitemap
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
