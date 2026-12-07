import Image from "next/image";
import { ArrowRight, Building2, CheckCircle2, Droplets, MapPin, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { CtaBand, ProcessSteps, TestimonialList, ValueGrid } from "@/components/sections/Blocks";
import { ClientProjectCard, IndustryCard, ProjectCard, ServiceCard } from "@/components/sections/Cards";
import { media } from "@/lib/content/seed-data";
import { getFeaturedExperienceProjects, getFeaturedProjects, getIndustries, getServices, getSiteSettings, getTestimonials } from "@/lib/content/repository";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export function generateMetadata() {
  return pageMetadata({
    title: "Vala Waterproofing | Waterproofing & Roofing Contractor in Mumbai",
    description:
      "Professional waterproofing, roofing and protective coating solutions in Mumbai for residential, commercial and industrial buildings. Request a site inspection from Vala Waterproofing.",
    path: "/",
  });
}

export default async function HomePage() {
  const [settings, services, clientProjects, projects, industries, testimonials] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getFeaturedExperienceProjects(3),
    getFeaturedProjects(3),
    getIndustries(),
    getTestimonials(),
  ]);
  const { home } = settings;
  const phone = settings.contact.phones[0];

  return (
    <>
      {/* ===== Hero ===== */}
      <section className="relative isolate flex min-h-[640px] items-end overflow-hidden bg-navy-950 sm:min-h-[720px] lg:min-h-[min(100svh,880px)]">
        <div className="hero-zoom absolute inset-0 -z-20">
          <Image
            src={media.appRoofMumbai.src}
            alt={media.appRoofMumbai.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/95 via-navy-950/75 to-navy-950/20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/50" />

        <div className="container-page w-full pb-10 pt-32 sm:pb-14 lg:pb-16">
          <div className="hero-rise max-w-3xl">
            <p className="eyebrow eyebrow-light mb-6">{home.heroEyebrow}</p>
            <h1 className="text-[2.6rem] font-extrabold leading-[1.02] text-white sm:text-6xl lg:text-7xl">{home.heroTitle}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80 sm:text-xl">{home.heroSubtitle}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/services" size="lg">
                Explore Our Services <ArrowRight className="size-4 transition group-hover/btn:translate-x-0.5" />
              </ButtonLink>
              <ButtonLink href="/contact#enquiry" variant="outline-light" size="lg">
                Request a Consultation
              </ButtonLink>
            </div>
          </div>

          {/* Capability strip: factual descriptors, not statistics */}
          <ul aria-label="At a glance" className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 backdrop-blur-md lg:mt-20 lg:grid-cols-4">
            {[
              { Icon: MapPin, term: "Based in", detail: "Mumbai" },
              { Icon: Building2, term: "Sectors", detail: "Residential · Commercial · Industrial" },
              { Icon: Droplets, term: "Systems", detail: "Membrane · Chemical · PU · Coatings" },
              { Icon: ShieldCheck, term: "Assurance", detail: "Warranty on selected services" },
            ].map(({ Icon, term, detail }) => (
              <li key={term} className="flex items-start gap-3 bg-navy-950/60 p-4 sm:p-5">
                <Icon className="mt-0.5 size-5 shrink-0 text-amber-500" aria-hidden="true" />
                <p>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">{term}</span>
                  <span className="mt-1 block text-sm font-semibold text-white sm:text-[15px]">{detail}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== Selected experience (from the existing site) ===== */}
      {home.experience.length > 0 && (
        <section aria-label="Selected experience" className="border-b border-concrete-200 bg-concrete-50">
          <div className="container-page flex flex-col gap-4 py-6 lg:flex-row lg:items-center lg:gap-10">
            <p className="shrink-0 font-display text-xs font-bold uppercase tracking-[0.18em] text-concrete-500">Selected experience</p>
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {home.experience.map((item) => (
                <li key={item} className="flex items-center gap-2 font-display text-[15px] font-bold text-navy-900">
                  <CheckCircle2 className="size-4 text-amber-600" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ===== Company introduction ===== */}
      <Section labelledBy="intro-heading">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="relative lg:col-span-6">
            <div className="relative pb-[22%]">
              <Photo media={media.appSlopedRoof} sizes="(min-width: 1024px) 40vw, 85vw" className="aspect-[4/3] w-[85%] rounded-sm" />
              <Photo
                media={media.membraneUnderlay}
                sizes="(min-width: 1024px) 28vw, 60vw"
                className="!absolute bottom-0 right-0 aspect-[16/10] w-[58%] rounded-sm border-[6px] border-white shadow-lift"
              />
              <div aria-hidden="true" className="absolute -left-4 top-8 -z-10 h-2/3 w-24 bg-amber-500 sm:-left-6" />
            </div>
            <p className="mt-4 text-xs text-concrete-500">Photographs from Vala project sites.</p>
          </Reveal>
          <div className="lg:col-span-6">
            <Reveal>
              <p className="eyebrow mb-4">About Vala</p>
              <h2 id="intro-heading" className="text-3xl font-extrabold leading-[1.1] sm:text-4xl">
                {home.introTitle}
              </h2>
              <div className="prose-body mt-6 text-[17px] leading-relaxed">
                {home.introBody.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Reveal>
            {home.approach.length > 0 && (
              <Reveal delay={0.1} className="mt-8 rounded-sm border border-concrete-200 bg-concrete-50 p-6">
                <p className="mb-4 font-display text-sm font-bold uppercase tracking-[0.14em] text-navy-900">Our approach</p>
                <ol className="grid gap-3 sm:grid-cols-2">
                  {home.approach.map((step, i) => (
                    <li key={step} className="flex gap-3 text-[15px] leading-snug">
                      <span className="font-display font-extrabold text-amber-700">{i + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}
            <Reveal delay={0.15} className="mt-8">
              <ButtonLink href="/about" variant="dark">
                Read More About Us <ArrowRight className="size-4" />
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* ===== Services ===== */}
      <Section tone="concrete" labelledBy="services-heading">
        <SectionHeading
          id="services-heading"
          eyebrow="What we do"
          title="Waterproofing & roofing services"
          intro="Proven working methods, quality materials and experienced execution for every part of the building envelope."
          action={
            <ButtonLink href="/services" variant="outline">
              All Services <ArrowRight className="size-4" />
            </ButtonLink>
          }
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={(i % 3) * 0.06}>
              <ServiceCard service={s} index={i} />
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* ===== Trusted project experience (client projects) ===== */}
      {clientProjects.length > 0 && (
        <Section labelledBy="experience-heading">
          <SectionHeading
            id="experience-heading"
            eyebrow="Our portfolio"
            title="Trusted Project Experience"
            intro="Delivering waterproofing, civil construction and building protection solutions across diverse project requirements."
            action={
              <ButtonLink href="/projects" variant="dark">
                Explore All Projects <ArrowRight className="size-4" />
              </ButtonLink>
            }
          />
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {clientProjects.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={i * 0.06}>
                <ClientProjectCard project={p} />
              </Reveal>
            ))}
          </ul>
        </Section>
      )}

      {/* ===== Why choose Vala ===== */}
      <Section tone="navy" labelledBy="why-heading" className="bg-blueprint">
        <SectionHeading
          id="why-heading"
          tone="light"
          eyebrow="Why choose Vala"
          title="Waterproofing done properly, the first time."
          intro="Most leaks come back because the cause was never found. Our work starts with diagnosis and ends with testing."
          action={
            <ButtonLink href="/why-choose-us" variant="outline-light">
              Our Commitments <ArrowRight className="size-4" />
            </ButtonLink>
          }
        />
        <ValueGrid items={settings.whyChoose} />
      </Section>

      {/* ===== Featured projects ===== */}
      {projects.length > 0 && (
        <Section labelledBy="projects-heading">
          <SectionHeading
            id="projects-heading"
            eyebrow="Featured projects"
            title="Work from our sites"
            intro="A selection of waterproofing and roofing work carried out by the Vala team."
            action={
              <ButtonLink href="/projects" variant="outline">
                View All Projects <ArrowRight className="size-4" />
              </ButtonLink>
            }
          />
          <div className="grid gap-6 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <ProjectCard project={projects[0]} size="lg" />
            </Reveal>
            <div className="grid gap-6 lg:col-span-5">
              {projects.slice(1, 3).map((p, i) => (
                <Reveal key={p.slug} delay={0.08 * (i + 1)}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* ===== Industries ===== */}
      <Section tone="concrete" labelledBy="industries-heading">
        <SectionHeading
          id="industries-heading"
          eyebrow="Industries we serve"
          title="From homes to warehouses"
          intro="Our systems are selected for how a building is used, whether that's a family home, a commercial facility or an industrial shed."
        />
        <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {industries.map((industry, i) => (
            <Reveal as="li" key={industry.slug} delay={i * 0.06}>
              <IndustryCard industry={industry} />
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* ===== Process ===== */}
      <Section labelledBy="process-heading">
        <SectionHeading
          id="process-heading"
          eyebrow="How we work"
          title="A clear process from enquiry to handover"
          intro="Every project follows the same disciplined sequence, so you always know what happens next."
        />
        <ProcessSteps steps={settings.process} />
      </Section>

      {/* ===== Testimonials (only genuine, published feedback) ===== */}
      {testimonials.length > 0 && (
        <Section tone="concrete" labelledBy="testimonials-heading">
          <SectionHeading id="testimonials-heading" eyebrow="Client feedback" title="What our clients say" />
          <TestimonialList testimonials={testimonials} />
        </Section>
      )}

      <CtaBand title="Have a waterproofing or construction requirement?" phone={phone} />
    </>
  );
}
