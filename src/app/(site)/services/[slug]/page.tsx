import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, Phone } from "lucide-react";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Breadcrumbs, CheckList } from "@/components/sections/Blocks";
import { ProjectCard, ServiceCard } from "@/components/sections/Cards";
import { Gallery } from "@/components/sections/Gallery";
import { ProjectVideo } from "@/components/sections/ProjectVideo";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { getProjects, getService, getServiceOptions, getServices, getSiteSettings } from "@/lib/content/repository";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/utils";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};
  return pageMetadata({
    title: service.seoTitle ?? service.title,
    description: service.seoDescription ?? service.summary,
    path: `/services/${service.slug}`,
    image: service.hero.src,
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();

  const [allServices, projects, settings, serviceOptions] = await Promise.all([getServices(), getProjects(), getSiteSettings(), getServiceOptions()]);
  const relatedProjects = projects.filter((p) => p.serviceSlugs.includes(service.slug)).slice(0, 3);
  const related = allServices.filter((s) => s.slug !== service.slug && s.group === service.group).concat(allServices.filter((s) => s.group !== service.group)).slice(0, 3);
  const gallery = [service.hero, ...service.gallery].filter((m, i, arr) => arr.findIndex((x) => x.src === m.src) === i);
  const phone = settings.contact.phones[0];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy-950 pt-[72px] text-white lg:pt-20">
        <div className="bg-blueprint absolute inset-0 -z-10 opacity-60" />
        <div className="container-page grid items-center gap-10 pb-14 pt-10 lg:grid-cols-12 lg:gap-14 lg:pb-20 lg:pt-14">
          <div className="lg:col-span-6">
            <Breadcrumbs
              items={[
                { name: "Home", path: "/" },
                { name: "Services", path: "/services" },
                { name: service.shortTitle, path: `/services/${service.slug}` },
              ]}
            />
            <div className="hero-rise">
              <p className="eyebrow eyebrow-light mb-5">{service.group}</p>
              <h1 className="text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl">{service.title}</h1>
              <p className="mt-6 text-lg leading-relaxed text-white/75">{service.summary}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="#enquiry" size="lg">
                  Enquire About This Service
                </ButtonLink>
                <ButtonAnchor href={telHref(phone)} variant="outline-light" size="lg">
                  <Phone className="size-4" /> Call Us
                </ButtonAnchor>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <Photo media={service.hero} priority sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] rounded-sm shadow-lift" />
          </div>
        </div>
      </section>

      {/* Overview */}
      <Section labelledBy="overview-heading">
        <div className="grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-4">Service overview</p>
            <h2 id="overview-heading" className="text-3xl font-extrabold leading-tight">
              About {service.shortTitle}
            </h2>
            <div className="prose-body mt-6 text-[17px] leading-relaxed">
              {service.overview.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {service.scope && service.scope.length > 0 && (
              <>
                <h3 className="mt-10 font-display text-sm font-bold uppercase tracking-[0.14em] text-navy-900">Work includes</h3>
                <CheckList items={service.scope} className="mt-5" />
              </>
            )}
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <aside className="rounded-sm border border-concrete-200 bg-concrete-50 p-8">
              <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-navy-900">Application areas</h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {service.applications.map((a) => (
                  <li key={a} className="rounded-sm border border-concrete-300 bg-white px-3 py-1.5 text-sm font-semibold text-ink">
                    {a}
                  </li>
                ))}
              </ul>
              <div className="mt-8 border-t border-concrete-200 pt-6">
                <p className="text-sm font-semibold text-ink">Talk to us about your site</p>
                <div className="mt-4 grid gap-2">
                  <ButtonAnchor href={telHref(phone)} variant="dark" className="w-full">
                    <Phone className="size-4" /> {phone}
                  </ButtonAnchor>
                  <ButtonAnchor
                    href={whatsappHref(settings.contact.whatsapp, `Hello Vala Waterproofing, I would like to enquire about ${service.title}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline"
                    className="w-full"
                  >
                    <WhatsAppIcon className="size-4" /> WhatsApp
                  </ButtonAnchor>
                </div>
              </div>
            </aside>
          </Reveal>
        </div>
      </Section>

      {/* Problems addressed */}
      {service.problems.length > 0 && (
        <Section tone="concrete" labelledBy="problems-heading">
          <SectionHeading id="problems-heading" eyebrow="Common problems" title="Problems this service addresses" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {service.problems.map((p, i) => (
              <Reveal as="li" key={p} delay={i * 0.05} className="flex gap-4 rounded-sm border border-concrete-200 bg-white p-6">
                <AlertTriangle className="size-5 shrink-0 text-amber-600" aria-hidden="true" />
                <p className="text-[15px] font-semibold leading-snug text-ink">{p}</p>
              </Reveal>
            ))}
          </ul>
        </Section>
      )}

      {/* Solution & materials (only when there is something to say: nothing is invented to fill it) */}
      {(service.solution || service.methods.length > 0 || service.materials.length > 0) && (
      <Section labelledBy="solution-heading">
        <div className={service.methods.length > 0 ? "grid gap-14 lg:grid-cols-2 lg:gap-20" : "max-w-3xl"}>
          <Reveal>
            <p className="eyebrow mb-4">Technical solution</p>
            <h2 id="solution-heading" className="text-3xl font-extrabold leading-tight">
              How we solve it
            </h2>
            {service.solution && <p className="mt-6 text-[17px] leading-relaxed">{service.solution}</p>}
            {service.materials.length > 0 && (
              <>
                <h3 className="mt-10 font-display text-sm font-bold uppercase tracking-[0.14em] text-navy-900">Materials & systems</h3>
                <CheckList items={service.materials} className="mt-5" />
              </>
            )}
          </Reveal>
          {service.methods.length > 0 && (
          <Reveal delay={0.1}>
            <p className="eyebrow mb-4">Execution process</p>
            <h2 className="text-3xl font-extrabold leading-tight">Working method</h2>
            <ol className="mt-8 divide-y divide-concrete-200 border-y border-concrete-200">
              {service.methods.map((m, i) => (
                <li key={m} className="flex items-baseline gap-5 py-4">
                  <span className="w-7 shrink-0 font-display text-sm font-extrabold text-amber-700">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[15px] font-semibold text-ink">{m}</span>
                </li>
              ))}
            </ol>
          </Reveal>
          )}
        </div>
      </Section>
      )}

      {/* Work in action: one or more videos, in order, each playing independently */}
      {service.videos && service.videos.length > 0 && (
        <Section tone="navy" className="bg-blueprint" labelledBy="service-video-heading">
          <Reveal className="mb-12 max-w-2xl lg:mb-16">
            <p className="eyebrow eyebrow-light mb-4">{service.videos.length > 1 ? "Videos" : "Video"}</p>
            <h2 id="service-video-heading" className="text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              {service.shortTitle} – Work in Action
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-white/70">
              {service.videos.length > 1 ? "Footage from Vala project sites, in the order the work is carried out. Videos play one at a time." : "Footage from a Vala project site showing this work being carried out."}
            </p>
          </Reveal>
          {service.videos.length > 1 ? (
            /*
             * Several videos: one horizontal line — side by side on desktop, a swipeable row on mobile.
             * Each item spans three shared rows (heading / description / video) via subgrid, so the
             * videos line up even when headings or descriptions wrap to different lengths.
             */
            <ol
              aria-label="Videos, in order"
              className={`-mx-4 grid snap-x snap-mandatory scroll-px-4 auto-cols-[82%] grid-flow-col grid-rows-[auto_auto_auto] gap-x-5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:auto-cols-[46%] sm:px-6 lg:mx-0 lg:snap-none lg:grid-flow-row lg:gap-x-10 lg:overflow-visible lg:px-0 lg:pb-0 ${
                service.videos.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"
              }`}
            >
              {service.videos.map((video, i) => (
                <li key={video.src} className="row-span-3 grid snap-start grid-rows-subgrid">
                  <div>
                    <p className="font-display text-sm font-bold text-amber-500">
                      {String(i + 1).padStart(2, "0")} / {String(service.videos!.length).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 text-xl font-extrabold leading-snug text-white sm:text-2xl">{video.title ?? `${service.shortTitle} – Work in Action`}</h3>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/70">{video.description}</p>
                  <div className="mt-6">
                    <ProjectVideo video={video} title={`${video.title ?? service.title}: Vala Waterproofing video`} />
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <ol className="space-y-16 lg:space-y-20">
              {service.videos.map((video) => (
                <li key={video.src} className="grid items-start gap-8 lg:grid-cols-12 lg:gap-14">
                  <Reveal className="lg:col-span-5 lg:pt-6">
                    <h3 className="mt-2 text-2xl font-extrabold leading-snug text-white">{video.title ?? `${service.shortTitle} – Work in Action`}</h3>
                    {video.description && <p className="mt-4 text-[16px] leading-relaxed text-white/70">{video.description}</p>}
                  </Reveal>
                  <Reveal delay={0.08} className="lg:col-span-7">
                    <ProjectVideo video={video} title={`${video.title ?? service.title}: Vala Waterproofing video`} />
                  </Reveal>
                </li>
              ))}
            </ol>
          )}
        </Section>
      )}

      {/* Photographs */}
      <Section tone="concrete" labelledBy="photos-heading">
        <SectionHeading id="photos-heading" eyebrow="Photographs" title={`${service.shortTitle} in practice`} />
        <Gallery items={gallery} />
      </Section>

      {relatedProjects.length > 0 && (
        <Section labelledBy="rp-heading">
          <SectionHeading
            id="rp-heading"
            eyebrow="Related projects"
            title="Where we've delivered this"
            action={
              <ButtonLink href="/projects" variant="outline">
                All Projects <ArrowRight className="size-4" />
              </ButtonLink>
            }
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {relatedProjects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </Section>
      )}

      {/* Enquiry */}
      <Section tone="navy" className="bg-blueprint" id="enquiry" labelledBy="enquiry-heading">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow eyebrow-light mb-4">Enquiry</p>
            <h2 id="enquiry-heading" className="text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              Request a site inspection for {service.shortTitle}
            </h2>
            <p className="mt-5 text-lg text-white/70">Share a few details and our team will get back to you to discuss the problem and arrange an inspection.</p>
          </div>
          <div className="rounded-sm bg-white p-6 sm:p-8 lg:col-span-7">
            <EnquiryForm services={serviceOptions} defaultService={service.slug} />
          </div>
        </div>
      </Section>

      {/* Related services */}
      <Section labelledBy="rs-heading">
        <SectionHeading id="rs-heading" eyebrow="Related services" title="You may also need" />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((s) => (
            <li key={s.slug}>
              <ServiceCard service={s} />
            </li>
          ))}
        </ul>
      </Section>

      <JsonLd data={serviceJsonLd(service)} />
    </>
  );
}
