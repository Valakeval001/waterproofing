import Link from "next/link";
import { ChevronRight, Phone, Quote } from "lucide-react";
import type { Media, Testimonial, ValuePoint } from "@/lib/content/types";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { Photo, RepresentativeLabel } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { cn, telHref } from "@/lib/utils";

/** Inner-page hero: dark band with optional photograph and breadcrumbs. */
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  crumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  image?: Media;
  crumbs: { name: string; path: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 pt-[72px] text-white lg:pt-20">
      {image && (
        <>
          <Photo media={image} priority sizes="100vw" className="!absolute inset-0 -z-20 !bg-navy-950" imgClassName="opacity-45" hideLabel />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/30" />
          {image.representative && <RepresentativeLabel className="!bottom-3 !left-auto right-3" />}
        </>
      )}
      <div className="bg-blueprint absolute inset-0 -z-10 opacity-60" />
      <div className="container-page pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        <Breadcrumbs items={crumbs} />
        <div className="hero-rise max-w-3xl">
          {eyebrow && <p className="eyebrow eyebrow-light mb-5">{eyebrow}</p>}
          <h1 className="text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl lg:text-6xl">{title}</h1>
          {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">{intro}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/60">
          {items.map((item, i) => (
            <li key={item.path} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="size-3.5 text-white/35" aria-hidden="true" />}
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-white/90">
                  {item.name}
                </span>
              ) : (
                <Link href={item.path} className="inline-block py-1 transition hover:text-amber-500">
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(items)} />
    </>
  );
}

/** Numbered value grid used for "Why choose" on dark backgrounds. */
export function ValueGrid({ items, tone = "dark" }: { items: ValuePoint[]; tone?: "dark" | "light" }) {
  return (
    <ul className={cn("grid gap-px overflow-hidden rounded-sm sm:grid-cols-2 lg:grid-cols-3", tone === "dark" ? "bg-white/10" : "bg-concrete-200")}>
      {items.map((item, i) => (
        <Reveal as="li" key={item.title} delay={(i % 3) * 0.06} className={cn("group relative p-8 lg:p-10", tone === "dark" ? "bg-navy-950" : "bg-white")}>
          <span className={cn("font-display text-sm font-bold", tone === "dark" ? "text-amber-500" : "text-amber-700")}>{String(i + 1).padStart(2, "0")}</span>
          <h3 className={cn("mt-6 text-xl font-bold", tone === "dark" && "text-white")}>{item.title}</h3>
          <p className={cn("mt-3 text-[15px] leading-relaxed", tone === "dark" ? "text-white/65" : "")}>{item.body}</p>
          <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-amber-500 transition-transform duration-500 group-hover:scale-x-100" />
        </Reveal>
      ))}
    </ul>
  );
}

export function ProcessSteps({ steps }: { steps: ValuePoint[] }) {
  return (
    <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-14 xl:grid-cols-6 xl:gap-6">
      <div aria-hidden="true" className="absolute left-0 right-0 top-6 hidden h-px bg-concrete-300 xl:block" />
      {steps.map((step, i) => (
        <Reveal as="li" key={step.title} delay={i * 0.05} className="relative">
          <span className="relative z-10 flex size-12 items-center justify-center rounded-sm border border-concrete-300 bg-white font-display text-base font-extrabold text-navy-900 shadow-card">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed">{step.body}</p>
        </Reveal>
      ))}
    </ol>
  );
}

export function TestimonialList({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {testimonials.map((t) => (
        <li key={t.id} className="flex flex-col rounded-sm border border-concrete-200 bg-white p-8">
          <Quote className="size-7 text-amber-500" aria-hidden="true" />
          <blockquote className="mt-5 flex-1 text-[17px] leading-relaxed text-ink">“{t.quote}”</blockquote>
          <p className="mt-6 border-t border-concrete-200 pt-5 text-sm">
            <span className="font-bold text-ink">{t.clientName}</span>
            {(t.clientRole || t.company) && <span className="block text-concrete-500">{[t.clientRole, t.company].filter(Boolean).join(", ")}</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function CtaBand({
  title = "Have a waterproofing or roofing requirement?",
  body = "Tell us about the problem. We'll inspect the site, identify the cause and recommend the right system.",
  phone,
}: {
  title?: string;
  body?: string;
  phone: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-amber-500">
      <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 size-[420px] rotate-45 border-[48px] border-navy-950/[0.06]" />
      <div className="container-page flex flex-col gap-8 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-20">
        <Reveal className="max-w-2xl">
          <h2 className="text-3xl font-extrabold leading-tight text-navy-950 sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-navy-950/75">{body}</p>
        </Reveal>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/contact#enquiry" variant="dark" size="lg">
            Request a Consultation
          </ButtonLink>
          <ButtonAnchor href={telHref(phone)} variant="outline" size="lg" className="border-navy-950/30 hover:bg-navy-950">
            <Phone className="size-4" /> {phone}
          </ButtonAnchor>
        </div>
      </div>
    </section>
  );
}

export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-[15px] leading-relaxed">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 bg-amber-500" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
