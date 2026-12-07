import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Industry, Project, Service } from "@/lib/content/types";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/utils";
import type { EditorialSize } from "@/lib/editorial-layout";

export { editorialLayout } from "@/lib/editorial-layout";

export function ServiceCard({ service, index }: { service: Service; index?: number }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-concrete-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-navy-900/20 hover:shadow-lift"
    >
      <Photo
        media={service.hero}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[16/10]"
        imgClassName="transition duration-700 ease-out group-hover:scale-105"
      />
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-concrete-500">
          <span>{service.group}</span>
          {index !== undefined && <span className="font-display text-concrete-500">{String(index + 1).padStart(2, "0")}</span>}
        </div>
        <h3 className="text-xl font-bold leading-snug">{service.shortTitle}</h3>
        <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed">{service.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-bold text-navy-900">
          Explore service
          <ArrowUpRight className="size-4 text-amber-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function ProjectCard({ project, size = "md", priority }: { project: Project; size?: "md" | "lg"; priority?: boolean }) {
  return (
    <Link href={`/projects/${project.slug}`} className="group relative block h-full overflow-hidden rounded-sm bg-navy-950">
      <Photo
        media={project.cover}
        priority={priority}
        sizes={size === "lg" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"}
        className={cn("h-full", size === "lg" ? "min-h-[420px] lg:min-h-[560px]" : "min-h-[340px]")}
        imgClassName="opacity-90 transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
        hideLabel
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]">
          <span className="rounded-xs bg-amber-500 px-2 py-1 text-navy-950">{project.categories[0]?.name}</span>
          {project.industry && <span className="rounded-xs bg-white/15 px-2 py-1 text-white backdrop-blur-sm">{project.industry.name}</span>}
        </div>
        {project.client && <p className="mb-1 text-sm font-semibold text-white/75">{project.client.name}</p>}
        <h3 className={cn("font-bold leading-tight text-white", size === "lg" ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl")}>{project.title}</h3>
        {project.location && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-white/70">
            <MapPin className="size-3.5" /> {project.location}
          </p>
        )}
        {size === "lg" && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75">{project.summary}</p>}
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-white">
          View project
          <ArrowUpRight className="size-4 text-amber-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function IndustryCard({ industry }: { industry: Industry }) {
  return (
    <Link href={`/industries#${industry.slug}`} className="group block">
      <Photo
        media={industry.image}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/3] rounded-sm"
        imgClassName="transition duration-700 ease-out group-hover:scale-105"
      />
      <div className="mt-5 flex items-start justify-between gap-4 border-t border-concrete-300 pt-5">
        <div>
          <h3 className="text-xl font-bold">{industry.name}</h3>
          <p className="mt-1.5 text-[15px]">{industry.summary}</p>
        </div>
        <ArrowUpRight className="mt-1 size-5 shrink-0 text-amber-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}

/**
 * Company identity: the client's real logo when one has been uploaded, otherwise the
 * name professionally typeset. Logos are never invented.
 */
export function ClientMark({ client, className }: { client: NonNullable<Project["client"]>; className?: string }) {
  if (client.logo) {
    return (
      <span className={cn("relative block h-10 w-36", className)}>
        <Image src={client.logo.src} alt={`${client.name} logo`} fill sizes="144px" className="object-contain object-left" />
      </span>
    );
  }
  return <span className={cn("block font-display text-2xl font-extrabold leading-none tracking-[-0.02em] text-ink", className)}>{client.name}</span>;
}

/** Homepage "Trusted Project Experience" card. */
export function ClientProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-sm border border-concrete-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <Photo
        media={project.cover}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/3]"
        imgClassName="transition duration-700 ease-out group-hover:scale-105"
      />
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        {project.client ? (
          <>
            <ClientMark client={project.client} />
            <p className="mt-3 text-[15px] font-semibold text-concrete-600">{project.title}</p>
          </>
        ) : (
          <>
            <span className="block font-display text-2xl font-extrabold leading-none tracking-[-0.02em] text-ink">{project.title}</span>
            {project.location && <p className="mt-3 text-[15px] font-semibold text-concrete-600">{project.location}</p>}
          </>
        )}
        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Work categories">
          {project.categories.map((c) => (
            <li key={c.slug} className="rounded-xs bg-concrete-100 px-2 py-1 text-xs font-bold text-navy-900">
              {c.name}
            </li>
          ))}
        </ul>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-7 text-sm font-bold text-navy-900">
          View Project
          <ArrowUpRight className="size-4 text-amber-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

const EDITORIAL: Record<EditorialSize, { col: string; aspect: string; sizes: string }> = {
  // Row widths on a 6-col grid; aspects chosen so cards in the same row share an image height.
  large: { col: "md:col-span-2 lg:col-span-4", aspect: "aspect-[4/3] lg:aspect-[16/10]", sizes: "(min-width: 1024px) 66vw, 100vw" },
  small: { col: "lg:col-span-2", aspect: "aspect-[4/3] lg:aspect-[4/5]", sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" },
  third: { col: "lg:col-span-2", aspect: "aspect-[4/3]", sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" },
  half: { col: "lg:col-span-3", aspect: "aspect-[4/3] lg:aspect-[3/2]", sizes: "(min-width: 1024px) 50vw, 100vw" },
  full: { col: "md:col-span-2 lg:col-span-6", aspect: "aspect-[4/3] lg:aspect-[21/9]", sizes: "100vw" },
};

export function EditorialProjectCard({ project, size, priority }: { project: Project; size: EditorialSize; priority?: boolean }) {
  const cfg = EDITORIAL[size];
  const prominent = size === "large" || size === "full";
  return (
    <article className={cn("group relative flex flex-col", cfg.col)}>
      <Photo
        media={project.cover}
        priority={priority}
        sizes={cfg.sizes}
        className={cn("rounded-sm", cfg.aspect)}
        imgClassName="transition duration-700 ease-out group-hover:scale-[1.04]"
      />
      <div className="flex flex-1 flex-col pt-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-[0.14em]">
          <span className="text-amber-700">{project.client ? project.client.name : project.cover.representative ? (project.location ?? "Project experience") : "Vala site work"}</span>
          <span aria-hidden="true" className="h-3 w-px bg-concrete-300" />
          <span className="text-concrete-500">{project.categories.map((c) => c.name).join(" · ")}</span>
        </div>
        <h3 className={cn("mt-3 font-bold leading-snug", prominent ? "text-2xl sm:text-3xl" : "text-xl")}>
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {project.title}
          </Link>
        </h3>
        <p className={cn("mt-2 text-[15px] leading-relaxed", prominent ? "max-w-2xl" : "line-clamp-3")}>{project.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-navy-900">
          View Project
          <ArrowUpRight className="size-4 text-amber-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-sm ring-amber-500 ring-offset-4 group-has-[:focus-visible]:ring-2" />
    </article>
  );
}
