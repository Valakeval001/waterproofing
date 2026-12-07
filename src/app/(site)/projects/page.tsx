import { Section } from "@/components/ui/Section";
import { CtaBand, PageHero } from "@/components/sections/Blocks";
import { ClientMark } from "@/components/sections/Cards";
import { ProjectFilter } from "@/components/sections/ProjectFilter";
import { getProjectCategories, getProjects, getSiteSettings } from "@/lib/content/repository";
import { media } from "@/lib/content/seed-data";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export function generateMetadata() {
  return pageMetadata({
    title: "Projects",
    description:
      "Vala Waterproofing project portfolio: waterproofing, civil construction, painting & finishing and roofing works, including work at Wankhede Stadium and projects associated with Kalpataru and Painterior.",
    path: "/projects",
  });
}

export default async function ProjectsPage() {
  const [projects, categories, settings] = await Promise.all([getProjects(), getProjectCategories(), getSiteSettings()]);
  const companies = [...new Map(projects.filter((p) => p.client).map((p) => [p.client!.slug, p.client!])).values()];
  const hasIllustrative = projects.some((p) => p.cover.representative);

  return (
    <>
      <PageHero
        eyebrow="Projects"
        title="Our project portfolio"
        intro="Waterproofing, civil construction, finishing and roofing work delivered by the Vala team across diverse project requirements."
        image={media.appSlopedRoof}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ]}
      />
      {companies.length > 0 && (
        <section aria-labelledby="companies-heading" className="border-b border-concrete-200 bg-concrete-50">
          <div className="container-page flex flex-col gap-5 py-8 lg:flex-row lg:items-center lg:gap-12">
            <h2 id="companies-heading" className="shrink-0 font-display text-xs font-bold uppercase tracking-[0.18em] text-concrete-500">
              Project experience with
            </h2>
            <ul className="flex flex-wrap items-center gap-x-10 gap-y-4">
              {companies.map((c) => (
                <li key={c.slug}>
                  <ClientMark client={c} className="text-xl text-navy-900 sm:text-2xl" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <Section labelledBy="portfolio-heading">
        <h2 id="portfolio-heading" className="sr-only">
          All projects
        </h2>
        {projects.length > 0 ? (
          <ProjectFilter projects={projects} categories={categories} />
        ) : (
          <p className="py-16 text-center text-lg text-concrete-500">Project case studies are being added. Please check back soon.</p>
        )}
        {hasIllustrative && (
          <p className="mt-16 border-t border-concrete-200 pt-6 text-sm text-concrete-500">
            Images marked &ldquo;Representative image&rdquo; are illustrative photography, not photographs of the listed projects. Project
            photographs are added as they become available.
          </p>
        )}
      </Section>
      <CtaBand title="Planning a similar project?" phone={settings.contact.phones[0]} />
    </>
  );
}
