import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Info } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { CheckList, CtaBand, PageHero } from "@/components/sections/Blocks";
import { ClientMark, ProjectCard } from "@/components/sections/Cards";
import { Gallery } from "@/components/sections/Gallery";
import { ProjectVideo } from "@/components/sections/ProjectVideo";
import { WorkItems } from "@/components/sections/WorkItems";
import { getProject, getProjects, getRelatedProjects, getServices, getSiteSettings } from "@/lib/content/repository";
import { pageMetadata, projectJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.seoTitle ?? (project.client ? `${project.title} | ${project.client.name}` : project.title),
    description: project.seoDescription ?? project.summary,
    path: `/projects/${project.slug}`,
    image: project.cover.src,
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const [projects, services, settings, related] = await Promise.all([getProjects(), getServices(), getSiteSettings(), getRelatedProjects(project)]);
  const idx = projects.findIndex((p) => p.slug === project.slug);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const linkedServices = services.filter((s) => project.serviceSlugs.includes(s.slug));
  const allIllustrative = project.images.length > 0 && project.images.every((i) => i.representative);
  const someIllustrative = project.images.some((i) => i.representative);

  const facts = [
    { label: "Sector", value: project.industry?.name },
    { label: "Location", value: project.location },
    { label: "Completed", value: project.completedYear?.toString() },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <>
      <PageHero
        eyebrow={project.client ? project.client.name : project.categories[0]?.name}
        title={project.title}
        intro={project.summary}
        image={project.cover}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: project.client?.name ?? project.title, path: `/projects/${project.slug}` },
        ]}
      >
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Service categories">
          {project.categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/projects?category=${c.slug}`}
                className="inline-flex rounded-sm border border-white/25 px-3 py-1.5 text-sm font-semibold text-white/90 transition hover:border-amber-500 hover:text-amber-500"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </PageHero>

      <Section>
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            <Reveal>
              <p className="eyebrow mb-4">Project overview</p>
              <h2 className="text-3xl font-extrabold">{project.title}</h2>
              <div className="prose-body mt-5 text-[17px] leading-relaxed">
                {project.description.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Reveal>
            {(project.workExecuted || project.purpose) && (
              <Reveal>
                <h2 className="sr-only">Work summary</h2>
                <dl className="grid overflow-hidden rounded-sm border border-concrete-200 sm:grid-cols-2">
                  <div className="border-b border-concrete-200 p-6 sm:border-r">
                    <dt className="text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">Project category</dt>
                    <dd className="mt-2 font-display text-lg font-bold text-ink">{project.categories.map((c) => c.name).join(", ")}</dd>
                  </div>
                  {project.workExecuted && (
                    <div className="border-b border-concrete-200 bg-concrete-50 p-6">
                      <dt className="text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">Work executed</dt>
                      <dd className="mt-2 flex items-center gap-2.5 font-display text-lg font-bold text-ink">
                        <span aria-hidden="true" className="size-2 shrink-0 bg-amber-500" />
                        {project.workExecuted}
                      </dd>
                    </div>
                  )}
                  {project.purpose && (
                    <div className="p-6 sm:col-span-2">
                      <dt className="text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">Purpose</dt>
                      <dd className="mt-2 text-[17px] leading-relaxed text-ink">{project.purpose}</dd>
                    </div>
                  )}
                </dl>
              </Reveal>
            )}
            {project.workItems && project.workItems.length > 0 && <WorkItems items={project.workItems} />}
            {project.scope.length > 0 && !project.workItems?.length && (
              <Reveal>
                <h2 className="text-2xl font-extrabold">Scope of work</h2>
                <CheckList items={project.scope} className="mt-5 grid gap-x-8 sm:grid-cols-2 sm:space-y-0 sm:gap-y-3" />
              </Reveal>
            )}
            {project.challenges && (
              <Reveal>
                <h2 className="text-2xl font-extrabold">Challenges</h2>
                <p className="mt-4 text-[17px] leading-relaxed">{project.challenges}</p>
              </Reveal>
            )}
            {project.solution && (
              <Reveal>
                <h2 className="text-2xl font-extrabold">Technical execution</h2>
                <p className="mt-4 text-[17px] leading-relaxed">{project.solution}</p>
              </Reveal>
            )}
            {project.results && (
              <Reveal>
                <h2 className="text-2xl font-extrabold">Results</h2>
                <p className="mt-4 text-[17px] leading-relaxed">{project.results}</p>
              </Reveal>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              {project.client && (
                <div className="rounded-sm border border-concrete-200 p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">Company</p>
                  <ClientMark client={project.client} className="mt-3" />
                  {project.client.website && (
                    <a
                      href={project.client.website}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="mt-3 inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-navy-700 hover:underline"
                    >
                      Website <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              )}
              <div className="rounded-sm border border-concrete-200 p-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">Service categories</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {project.categories.map((c) => (
                    <li key={c.slug} className="rounded-xs bg-concrete-100 px-2 py-1 text-sm font-semibold text-navy-900">
                      {c.name}
                    </li>
                  ))}
                </ul>
                {facts.length > 0 && (
                  <dl className="mt-5 divide-y divide-concrete-200 border-t border-concrete-200">
                    {facts.map((f) => (
                      <div key={f.label} className="flex justify-between gap-4 py-3 text-[15px]">
                        <dt className="text-concrete-500">{f.label}</dt>
                        <dd className="text-right font-semibold text-ink">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              {linkedServices.length > 0 && (
                <div className="rounded-sm border border-concrete-200 p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">Related services</p>
                  <ul className="mt-3 space-y-1">
                    {linkedServices.map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} className="group flex items-center justify-between py-1.5 text-[15px] font-semibold text-ink hover:text-amber-700">
                          {s.shortTitle}
                          <ArrowRight className="size-4 text-amber-600 transition group-hover:translate-x-0.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <ButtonLink href="/contact#enquiry" variant="dark" className="w-full">
                Discuss a Similar Project
              </ButtonLink>
            </div>
          </aside>
        </div>
      </Section>

      {project.video && (
        <Section tone="navy" className="bg-blueprint" labelledBy="video-heading">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow eyebrow-light mb-4">Video</p>
              <h2 id="video-heading" className="text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                {project.video.title ?? "Project Work in Action"}
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/70">
                {project.workExecuted
                  ? `Footage from the ${project.workExecuted.toLowerCase()} carried out on this project.`
                  : "Footage of the work carried out on this project."}
              </p>
              {/* Steps beside the video only when they describe the footage itself (single-scope projects). */}
              {project.scope.length > 0 && !project.workItems?.length && (
                <ol className="mt-8 space-y-3 border-l border-white/15 pl-5">
                  {project.scope.map((step, i) => (
                    <li key={step} className="text-[15px] text-white/80">
                      <span className="mr-2 font-display font-bold text-amber-500">{String(i + 1).padStart(2, "0")}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              )}
            </Reveal>
            <Reveal delay={0.08} className="lg:col-span-8">
              <ProjectVideo
                video={project.video}
                title={`${project.video.title ?? project.workExecuted ?? project.title}${project.location ? `, ${project.location}` : ""}: Vala Waterproofing project video`}
              />
            </Reveal>
          </div>
        </Section>
      )}

      {project.images.length > 0 && (
        <Section tone="concrete" labelledBy="photos-heading">
          <SectionHeading id="photos-heading" eyebrow="Gallery" title={someIllustrative ? "Project imagery" : "Execution photographs"} />
          {someIllustrative && !allIllustrative && (
            <p className="-mt-6 mb-8 flex max-w-3xl items-start gap-2.5 text-sm text-concrete-600">
              <Info className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
              Images marked &ldquo;Representative image&rdquo; show the site or the type of work, not Vala&apos;s own work on this project.
            </p>
          )}
          {allIllustrative && (
            <p className="-mt-6 mb-8 flex max-w-3xl items-start gap-2.5 text-sm text-concrete-600">
              <Info className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
              These photographs show the site or the type of work involved. They are not photographs of Vala&apos;s own work on this project, which will be added.
            </p>
          )}
          <Gallery items={project.images} />
        </Section>
      )}

      {related.length > 0 && (
        <Section labelledBy="related-heading">
          <SectionHeading
            id="related-heading"
            eyebrow="Related projects"
            title="More from our portfolio"
            action={
              <ButtonLink href="/projects" variant="outline">
                All Projects <ArrowRight className="size-4" />
              </ButtonLink>
            }
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </Section>
      )}

      {projects.length > 1 && (
        <nav aria-label="Previous and next project" className="border-t border-concrete-200">
          <div className="container-page grid sm:grid-cols-2">
            <Link href={`/projects/${prev.slug}`} className="group flex items-center gap-4 border-concrete-200 py-8 sm:border-r sm:pr-8">
              <ArrowLeft className="size-5 shrink-0 text-amber-600 transition group-hover:-translate-x-1" />
              <span>
                <span className="block text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">Previous project</span>
                <span className="font-display text-lg font-bold text-ink">{prev.client?.name ?? prev.title}</span>
              </span>
            </Link>
            <Link href={`/projects/${next.slug}`} className="group flex items-center justify-end gap-4 border-t border-concrete-200 py-8 text-right sm:border-t-0 sm:pl-8">
              <span>
                <span className="block text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">Next project</span>
                <span className="font-display text-lg font-bold text-ink">{next.client?.name ?? next.title}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-amber-600 transition group-hover:translate-x-1" />
            </Link>
          </div>
        </nav>
      )}

      <CtaBand title="Planning a similar project?" phone={settings.contact.phones[0]} />
      <JsonLd data={projectJsonLd(project)} />
    </>
  );
}
