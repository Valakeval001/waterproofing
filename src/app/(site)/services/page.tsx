import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { CtaBand, PageHero } from "@/components/sections/Blocks";
import { ServiceCard } from "@/components/sections/Cards";
import { getServices, getSiteSettings } from "@/lib/content/repository";
import { media, productBrands, productBrandsGroup } from "@/lib/content/seed-data";
import { pageMetadata } from "@/lib/seo";
import { slugify } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return pageMetadata({
    title: "Waterproofing & Roofing Services",
    description:
      "Terrace, brickbat coba, sheet roof, Mangalore tile roof and basement waterproofing; thermal, epoxy and residential coatings, damp proofing; metal and clay tile roofing in Mumbai.",
    path: "/services",
  });
}

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSiteSettings()]);
  const groups = [...new Set(services.map((s) => s.group))];

  return (
    <>
      <PageHero
        eyebrow="Our services"
        title="Waterproofing & roofing services"
        intro="Professional waterproofing solutions with proven working methods, quality materials and experienced execution."
        image={media.appSlopedRoof}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]}
      >
        <nav aria-label="Service categories" className="mt-8 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g} href={`#${slugify(g)}`} className="rounded-sm border border-white/20 px-3.5 py-2 text-sm font-semibold text-white/85 transition hover:border-amber-500 hover:text-amber-500">
              {g}
            </a>
          ))}
        </nav>
      </PageHero>

      {groups.map((group, gi) => {
        const items = services.filter((s) => s.group === group);
        return (
          <Section key={group} id={slugify(group)} tone={gi % 2 ? "concrete" : "white"} labelledBy={`${slugify(group)}-heading`} className="!py-16 lg:!py-20">
            <div className="mb-10 flex items-baseline justify-between gap-6 border-b border-concrete-300 pb-5">
              <h2 id={`${slugify(group)}-heading`} className="text-2xl font-extrabold sm:text-3xl">
                {group}
              </h2>
              <span className="font-display text-sm font-bold text-concrete-500">
                {items.length} {items.length === 1 ? "service" : "services"}
              </span>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((s, i) => (
                <Reveal as="li" key={s.slug} delay={(i % 3) * 0.06}>
                  <ServiceCard service={s} />
                </Reveal>
              ))}
            </ul>
            {group === productBrandsGroup && productBrands.length > 0 && <ProductsWeUse />}
          </Section>
        );
      })}

      <CtaBand
        title="Not sure which system you need?"
        body="That's what the site inspection is for. We identify the cause first, then recommend the right treatment."
        phone={settings.contact.phones[0]}
      />
    </>
  );
}

/**
 * Products & brands Vala uses on coating work. Deliberately styled differently from the
 * service cards (typeset names on one panel, no links or images) so it reads as
 * "what we use", not as more services. Names only: no logos are available and no claims are made.
 */
function ProductsWeUse() {
  return (
    <section aria-labelledby="products-heading" className="mt-14 lg:mt-16">
      <Reveal className="border border-concrete-300 bg-white p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div>
            <p className="eyebrow mb-3">Materials</p>
            <h3 id="products-heading" className="text-xl font-extrabold sm:text-2xl">
              Products &amp; Brands We Use
            </h3>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-concrete-600">
            Products we use on coating and waterproofing work, chosen to suit each project. These are products, not separate services.
          </p>
        </div>
        <ul className="mt-8 grid grid-cols-2 border-l border-t border-concrete-200 lg:grid-cols-4">
          {productBrands.map((p) => (
            <li key={p.brand} className="flex min-h-[7.5rem] flex-col justify-center border-b border-r border-concrete-200 px-5 py-6 sm:px-7">
              <span className="font-display text-xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-2xl">{p.brand}</span>
              {p.product && <span className="mt-1.5 text-sm font-semibold text-amber-700">{p.product}</span>}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-concrete-500">Brand names and trademarks belong to their respective owners.</p>
      </Reveal>
    </section>
  );
}
