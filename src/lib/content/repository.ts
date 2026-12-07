import "server-only";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { paragraphs } from "@/lib/utils";
import * as seed from "./seed-data";
import { mergeSettings } from "./settings";
import { parseStoredWorkItems } from "./work-items";
import type { Industry, Media, NamedRef, Project, Service, SiteSettings, Testimonial } from "./types";

/**
 * Read-only content access for the public website.
 * Reads from PostgreSQL when configured; if the database is not configured or a
 * query fails, falls back to the verified baseline content in ./seed-data so the
 * site never renders an error page because of a DB outage.
 */
// Shared across module instances (dev mode compiles one per route).
const warnState = globalThis as unknown as { __valaDbWarnAt?: number };

/** Connection problems are reported as one short warning per minute instead of an error per query. */
function isConnectionError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError && ["P1001", "P1002", "P1017"].includes(error.code))
  );
}

async function withFallback<T>(label: string, query: () => Promise<T>, fallback: () => T): Promise<T> {
  if (!db) return fallback();
  try {
    return await query();
  } catch (error) {
    if (isConnectionError(error)) {
      if (Date.now() - (warnState.__valaDbWarnAt ?? 0) > 60_000) {
        warnState.__valaDbWarnAt = Date.now();
        logger.warn(
          "Database unreachable: serving built-in content. Start it with `npm run db:local`, or remove DATABASE_URL from .env.local.",
        );
      }
    } else {
      logger.error(`content:${label} failed, serving fallback content`, { error });
    }
    return fallback();
  }
}

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------

type DbMedia = { url: string; alt: string; width: number; height: number; isRepresentative: boolean };
const PLACEHOLDER: Media = { src: "/images/placeholder.svg", alt: "Image coming soon", width: 1200, height: 800 };

function toMedia(m: DbMedia | null | undefined): Media {
  if (!m) return PLACEHOLDER;
  return { src: m.url, alt: m.alt, width: m.width, height: m.height, representative: m.isRepresentative };
}

const serviceInclude = {
  heroImage: true,
  videos: { include: { poster: true }, orderBy: { sortOrder: "asc" } },
  images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
} satisfies Prisma.ServiceInclude;

function toService(s: Prisma.ServiceGetPayload<{ include: typeof serviceInclude }>): Service {
  return {
    slug: s.slug,
    title: s.title,
    shortTitle: s.shortTitle,
    group: s.group,
    summary: s.summary,
    overview: paragraphs(s.overview),
    problems: s.problems,
    solution: s.solution,
    methods: s.methods,
    scope: s.scope,
    materials: s.materials,
    applications: s.applications,
    hero: toMedia(s.heroImage),
    gallery: s.images.map((i) => toMedia(i.media)),
    videos: s.videos.map((v) => ({ src: v.url, title: v.title, description: v.description, poster: v.poster ? toMedia(v.poster) : null })),
    seoTitle: s.seoTitle,
    seoDescription: s.seoDescription,
  };
}

const projectInclude = {
  categories: { include: { category: true }, orderBy: { category: { sortOrder: "asc" } } },
  client: { include: { logo: true } },
  videoPoster: true,
  industry: true,
  coverImage: true,
  images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
  services: { select: { slug: true, published: true } },
} satisfies Prisma.ProjectInclude;

function toProject(p: Prisma.ProjectGetPayload<{ include: typeof projectInclude }>): Project {
  const ref = (x: { slug: string; name: string } | null): NamedRef | null => (x ? { slug: x.slug, name: x.name } : null);
  return {
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    description: paragraphs(p.description),
    categories: p.categories.map((c) => ref(c.category)!),
    industry: ref(p.industry),
    client: p.client
      ? { slug: p.client.slug, name: p.client.name, website: p.client.website, logo: p.client.logo ? toMedia(p.client.logo) : null }
      : null,
    location: p.location,
    completedYear: p.completedYear,
    scope: p.scope,
    challenges: p.challenges,
    solution: p.solution,
    results: p.results,
    workExecuted: p.workExecuted,
    purpose: p.purpose,
    video: p.videoUrl ? { src: p.videoUrl, poster: p.videoPoster ? toMedia(p.videoPoster) : null, title: p.videoTitle } : null,
    // Work item images are resolved in getProjects (one query for all projects).
    workItems: parseStoredWorkItems(p.workItems).map((w) => ({
      title: w.title,
      category: w.category,
      workExecuted: w.workExecuted,
      description: w.description,
      highlight: w.highlight,
      image: null,
    })),
    cover: toMedia(p.coverImage ?? p.images[0]?.media),
    images: p.images.map((i) => ({ ...toMedia(i.media), caption: i.caption })),
    featured: p.featured,
    serviceSlugs: p.services.filter((s) => s.published).map((s) => s.slug),
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
  };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export const getSiteSettings = cache(
  (): Promise<SiteSettings> =>
    withFallback(
      "settings",
      async () => mergeSettings(seed.siteSettings, await db!.siteSetting.findMany()),
      () => seed.siteSettings,
    ),
);

export const getServices = cache(
  (): Promise<Service[]> =>
    withFallback(
      "services",
      async () =>
        (
          await db!.service.findMany({ where: { published: true }, include: serviceInclude, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] })
        ).map(toService),
      () => seed.services,
    ),
);

export const getService = cache(async (slug: string): Promise<Service | null> => {
  return (await getServices()).find((s) => s.slug === slug) ?? null;
});

export const getProjects = cache(
  (): Promise<Project[]> =>
    withFallback(
      "projects",
      async () =>
        (
          await db!.project.findMany({
            where: { published: true },
            include: projectInclude,
            orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
          }).then(withWorkItemImages)
        ),
      () => [...seed.portfolioProjects, ...seed.projects],
    ),
);

type ProjectRow = Prisma.ProjectGetPayload<{ include: typeof projectInclude }>;

/** Maps projects and attaches work-item images with a single media query. */
async function withWorkItemImages(rows: ProjectRow[]): Promise<Project[]> {
  const ids = [
    ...new Set(rows.flatMap((r) => parseStoredWorkItems(r.workItems).flatMap((w) => [w.imageId, w.videoPosterId]).filter((x): x is string => Boolean(x)))),
  ];
  const assets = ids.length ? await db!.mediaAsset.findMany({ where: { id: { in: ids } } }) : [];
  const byId = new Map(assets.map((a) => [a.id, toMedia(a)]));
  return rows.map((row) => {
    const project = toProject(row);
    const stored = parseStoredWorkItems(row.workItems);
    project.workItems = project.workItems?.map((item, i) => {
      const w = stored[i];
      return {
        ...item,
        image: w?.imageId ? (byId.get(w.imageId) ?? null) : null,
        video: w?.videoUrl ? { src: w.videoUrl, title: w.videoTitle, poster: w.videoPosterId ? (byId.get(w.videoPosterId) ?? null) : null } : null,
      };
    });
    return project;
  });
}

export const getProject = cache(async (slug: string): Promise<Project | null> => {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
});

/** Own-photo site work (shown under "Work from our sites"): no client and a real cover photograph. */
const isSiteWork = (p: Project) => !p.client && !p.cover.representative;

/**
 * "Trusted Project Experience": featured client projects and experience entries
 * (e.g. Wankhede Stadium), i.e. everything featured that isn't own-photo site work.
 */
export async function getFeaturedExperienceProjects(limit = 3): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.featured && !isSiteWork(p)).slice(0, limit);
}

/** Featured projects documented with Vala's own site photographs ("Work from our sites"). */
export async function getFeaturedProjects(limit = 3): Promise<Project[]> {
  const own = (await getProjects()).filter(isSiteWork);
  const featured = own.filter((p) => p.featured);
  return (featured.length ? featured : own).slice(0, limit);
}

/** Projects sharing a category with the given project (for "Related projects"). */
export async function getRelatedProjects(project: Project, limit = 3): Promise<Project[]> {
  const cats = new Set(project.categories.map((c) => c.slug));
  const others = (await getProjects()).filter((p) => p.slug !== project.slug);
  const score = (p: Project) => p.categories.filter((c) => cats.has(c.slug)).length + (p.client ? 0.5 : 0);
  return others.sort((a, b) => score(b) - score(a)).slice(0, limit);
}

export const getProjectCategories = cache(
  (): Promise<NamedRef[]> =>
    withFallback(
      "categories",
      async () =>
        db!.projectCategory.findMany({
          where: { projects: { some: { project: { published: true } } } },
          orderBy: { sortOrder: "asc" },
          select: { slug: true, name: true },
        }),
      () => seed.projectCategories.filter((c) => [...seed.portfolioProjects, ...seed.projects].some((p) => p.categories.some((pc) => pc.slug === c.slug))),
    ),
);

export const getIndustries = cache(
  (): Promise<Industry[]> =>
    withFallback(
      "industries",
      async () =>
        (
          await db!.industry.findMany({
            where: { published: true },
            orderBy: { sortOrder: "asc" },
            include: { image: true, services: { where: { published: true }, select: { slug: true } } },
          })
        ).map((i) => ({
          slug: i.slug,
          name: i.name,
          summary: i.summary,
          description: i.description,
          applications: i.applications,
          image: toMedia(i.image),
          serviceSlugs: i.services.map((s) => s.slug),
        })),
      () => seed.industries,
    ),
);

export const getTestimonials = cache(
  (): Promise<Testimonial[]> =>
    withFallback(
      "testimonials",
      async () =>
        db!.testimonial.findMany({
          where: { published: true },
          orderBy: { sortOrder: "asc" },
          select: { id: true, clientName: true, clientRole: true, company: true, quote: true },
        }),
      () => seed.testimonials,
    ),
);

export const getSeoOverride = cache(
  (path: string): Promise<{ title: string; description: string; ogImageUrl: string | null } | null> =>
    withFallback(
      "seo",
      () => db!.seoSetting.findUnique({ where: { path }, select: { title: true, description: true, ogImageUrl: true } }),
      () => null,
    ),
);

/** Minimal service list for selects and navigation. */
export async function getServiceOptions(): Promise<{ slug: string; title: string; group: string }[]> {
  return (await getServices()).map(({ slug, shortTitle, group }) => ({ slug, title: shortTitle, group }));
}
