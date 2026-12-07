import { HardHat, ShieldCheck } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { CheckList, CtaBand, PageHero, ProcessSteps } from "@/components/sections/Blocks";
import { getSiteSettings } from "@/lib/content/repository";
import { media } from "@/lib/content/seed-data";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export function generateMetadata() {
  return pageMetadata({
    title: "About Us",
    description:
      "Vala Waterproofing is a Mumbai-based waterproofing and roofing contractor known for root-cause diagnosis, quality materials and reliable execution for residential, commercial and industrial projects.",
    path: "/about",
  });
}

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const { about } = settings;

  return (
    <>
      <PageHero
        eyebrow="About Vala Waterproofing"
        title="Trusted waterproofing experts in Mumbai."
        intro={settings.company.description}
        image={media.appSlopedRoof}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ]}
      />

      {/* Introduction */}
      <Section labelledBy="who-heading">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-4">Who we are</p>
            <h2 id="who-heading" className="text-3xl font-extrabold leading-tight sm:text-4xl">
              A specialist contractor for the building envelope.
            </h2>
            <div className="prose-body mt-6 text-[17px] leading-relaxed">
              {about.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-2 gap-4 self-start lg:col-span-5">
            <Photo media={media.tileDetail} sizes="(min-width: 1024px) 20vw, 50vw" className="row-span-2 aspect-[9/16] rounded-sm" />
            <Photo media={media.appSlopedRoof} sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-square rounded-sm" />
            <Photo media={media.metalSiteView} sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-square rounded-sm" />
          </Reveal>
        </div>
      </Section>

      {/* Vision & mission */}
      <Section tone="navy" className="bg-blueprint" labelledBy="vision-heading">
        <h2 id="vision-heading" className="sr-only">
          Vision and mission
        </h2>
        <div className="grid gap-px overflow-hidden rounded-sm bg-white/10 md:grid-cols-2">
          {[
            { label: "Our vision", text: about.vision },
            { label: "Our mission", text: about.mission },
          ].map((item, i) => (
            <Reveal key={item.label} delay={i * 0.08} className="bg-navy-950 p-8 sm:p-12">
              <p className="eyebrow eyebrow-light mb-6">{item.label}</p>
              <p className="font-display text-2xl font-semibold leading-snug text-white sm:text-[1.75rem]">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Values */}
      <Section labelledBy="values-heading">
        <SectionHeading id="values-heading" eyebrow="Our values" title="What guides every job" />
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {about.values.map((v, i) => (
            <Reveal as="li" key={v.title} delay={i * 0.06} className="border-t-2 border-navy-900 pt-6">
              <h3 className="text-lg font-bold">{v.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{v.body}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* Methodology & capabilities */}
      <Section tone="concrete" labelledBy="method-heading">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow mb-4">Working methodology</p>
            <h2 id="method-heading" className="text-3xl font-extrabold leading-tight">
              Preparation, application, testing.
            </h2>
            <ol className="mt-8 space-y-0 border-l border-concrete-300">
              {about.methodology.map((step, i) => (
                <li key={step} className="relative pb-6 pl-8 last:pb-0">
                  <span className="absolute -left-[9px] top-0.5 flex size-[18px] items-center justify-center rounded-full border-2 border-amber-500 bg-concrete-50 text-[9px] font-bold text-navy-900">
                    {i + 1}
                  </span>
                  <p className="text-[15px] font-semibold leading-relaxed text-ink">{step}</p>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow mb-4">Technical capabilities</p>
            <h2 className="text-3xl font-extrabold leading-tight">Systems we install</h2>
            <CheckList items={about.capabilities} className="mt-8" />
          </Reveal>
        </div>
      </Section>

      {/* Quality & safety */}
      <Section labelledBy="commitments-heading">
        <SectionHeading id="commitments-heading" eyebrow="Our commitments" title="Quality and safety on every site" />
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { Icon: ShieldCheck, title: "Quality commitment", text: about.quality },
            { Icon: HardHat, title: "Safety commitment", text: about.safety },
          ].map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08} className="rounded-sm border border-concrete-200 p-8 sm:p-10">
              <Icon className="size-8 text-amber-600" aria-hidden="true" />
              <h3 className="mt-6 text-xl font-bold">{title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed">{text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="concrete" labelledBy="process-heading">
        <SectionHeading id="process-heading" eyebrow="How we work" title="From first call to handover" />
        <ProcessSteps steps={settings.process} />
      </Section>

      <CtaBand phone={settings.contact.phones[0]} />
    </>
  );
}
