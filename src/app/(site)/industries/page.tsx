import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { CheckList, CtaBand, PageHero } from "@/components/sections/Blocks";
import { getIndustries, getServices, getSiteSettings } from "@/lib/content/repository";
import { media } from "@/lib/content/seed-data";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return pageMetadata({
    title: "Industries We Serve",
    description: "Waterproofing and roofing for residential buildings and housing societies, commercial buildings, and industrial sheds, factories and warehouses in Mumbai.",
    path: "/industries",
  });
}

export default async function IndustriesPage() {
  const [industries, services, settings] = await Promise.all([getIndustries(), getServices(), getSiteSettings()]);

  return (
    <>
      <PageHero
        eyebrow="Industries"
        title="Industries we serve"
        intro="Every sector puts different demands on a roof, terrace or basement. We select systems for how the building is actually used."
        image={media.appRoofMumbai}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Industries", path: "/industries" },
        ]}
      >
        <nav aria-label="Industries" className="mt-8 flex flex-wrap gap-2">
          {industries.map((i) => (
            <a key={i.slug} href={`#${i.slug}`} className="rounded-sm border border-white/20 px-3.5 py-2 text-sm font-semibold text-white/85 transition hover:border-amber-500 hover:text-amber-500">
              {i.name}
            </a>
          ))}
        </nav>
      </PageHero>

      {industries.map((industry, idx) => {
        const linked = services.filter((s) => industry.serviceSlugs.includes(s.slug));
        return (
          <section
            key={industry.slug}
            id={industry.slug}
            aria-labelledby={`${industry.slug}-heading`}
            className={cn("scroll-mt-20 py-20 lg:py-28", idx % 2 ? "bg-concrete-50" : "bg-white")}
          >
            <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <Reveal className={cn(idx % 2 && "lg:order-2")}>
                <Photo media={industry.image} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] rounded-sm" />
              </Reveal>
              <Reveal delay={0.08}>
                <p className="eyebrow mb-4">{String(idx + 1).padStart(2, "0")} · Sector</p>
                <h2 id={`${industry.slug}-heading`} className="text-3xl font-extrabold sm:text-4xl">
                  {industry.name}
                </h2>
                <p className="mt-2 font-semibold text-concrete-600">{industry.summary}</p>
                <p className="mt-5 text-[17px] leading-relaxed">{industry.description}</p>
                <h3 className="mt-8 font-display text-sm font-bold uppercase tracking-[0.14em] text-navy-900">Typical areas</h3>
                <CheckList items={industry.applications} className="mt-4 grid gap-x-6 sm:grid-cols-2 sm:space-y-0 sm:gap-y-3" />
                {linked.length > 0 && (
                  <>
                    <h3 className="mt-8 font-display text-sm font-bold uppercase tracking-[0.14em] text-navy-900">Relevant services</h3>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {linked.map((s) => (
                        <li key={s.slug}>
                          <Link
                            href={`/services/${s.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-sm border border-concrete-300 bg-white px-3 py-1.5 text-sm font-semibold text-ink transition hover:border-navy-900"
                          >
                            {s.shortTitle} <ArrowRight className="size-3.5 text-amber-600" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <ButtonLink href="/contact#enquiry" variant="dark" className="mt-10">
                  Discuss a {industry.name.toLowerCase()} project
                </ButtonLink>
              </Reveal>
            </div>
          </section>
        );
      })}

      <CtaBand phone={settings.contact.phones[0]} />
    </>
  );
}
