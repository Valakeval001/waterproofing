import { CheckCircle2 } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { CtaBand, PageHero, ProcessSteps, TestimonialList, ValueGrid } from "@/components/sections/Blocks";
import { getSiteSettings, getTestimonials } from "@/lib/content/repository";
import { media } from "@/lib/content/seed-data";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export function generateMetadata() {
  return pageMetadata({
    title: "Why Choose Vala Waterproofing",
    description:
      "Root-cause leakage diagnosis, the right system for each site, quality materials, monsoon-ready solutions, testing before handover and warranty on selected services.",
    path: "/why-choose-us",
  });
}

export default async function WhyChooseUsPage() {
  const [settings, testimonials] = await Promise.all([getSiteSettings(), getTestimonials()]);

  return (
    <>
      <PageHero
        eyebrow="Why choose Vala"
        title="Waterproofing done properly, the first time."
        intro="Most leaks return because the cause was never found or the wrong system was used. Our approach is built to prevent exactly that."
        image={media.cementSheetMembrane}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Why Choose Us", path: "/why-choose-us" },
        ]}
      />

      <Section tone="navy" className="bg-blueprint" labelledBy="reasons-heading">
        <SectionHeading id="reasons-heading" tone="light" eyebrow="Our difference" title="Six reasons clients call Vala" />
        <ValueGrid items={settings.whyChoose} />
      </Section>

      {settings.home.experience.length > 0 && (
        <Section labelledBy="exp-heading">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <p className="eyebrow mb-4">Experience</p>
              <h2 id="exp-heading" className="text-3xl font-extrabold sm:text-4xl">
                Trusted on demanding sites
              </h2>
              <ul className="mt-8 space-y-4">
                {settings.home.experience.map((e) => (
                  <li key={e} className="flex items-center gap-3 font-display text-lg font-bold text-navy-900">
                    <CheckCircle2 className="size-5 text-amber-600" aria-hidden="true" /> {e}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1}>
              <Photo media={media.metalSiteView} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] rounded-sm" />
            </Reveal>
          </div>
        </Section>
      )}

      <Section tone="concrete" labelledBy="process-heading">
        <SectionHeading id="process-heading" eyebrow="Our process" title="Accountable from start to finish" />
        <ProcessSteps steps={settings.process} />
      </Section>

      {testimonials.length > 0 && (
        <Section labelledBy="t-heading">
          <SectionHeading id="t-heading" eyebrow="Client feedback" title="What our clients say" />
          <TestimonialList testimonials={testimonials} />
        </Section>
      )}

      <CtaBand phone={settings.contact.phones[0]} />
    </>
  );
}
