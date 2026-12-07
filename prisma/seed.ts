/**
 * Seeds the database with Vala's verified baseline content.
 *
 *   npm run db:seed
 *
 * Idempotent and non-destructive: existing records (matched by slug/url/email) are
 * left untouched so admin edits are never overwritten. Site settings are NOT seeded:
 * the verified defaults live in code and DB rows only store admin overrides.
 *
 * To create the first owner account set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD and
 * (optionally) SEED_ADMIN_NAME before running.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { retiredServiceSlugs, portfolioProjects, clients, draftProjects, industries, media, projectCategories, projects, services } from "../src/lib/content/seed-data";
import type { Media } from "../src/lib/content/types";

const prisma = new PrismaClient();

async function seedMedia() {
  const ids = new Map<string, string>();
  for (const m of Object.values(media)) {
    const asset = await prisma.mediaAsset.upsert({
      where: { url: m.src },
      update: {},
      create: {
        url: m.src,
        alt: m.alt,
        width: m.width,
        height: m.height,
        folder: m.src.includes("/illustrative/") ? "illustrative" : m.representative ? "representative" : "site-photos",
        isRepresentative: Boolean(m.representative),
        credit: m.credit ?? null,
      },
    });
    ids.set(m.src, asset.id);
  }
  console.log(`  media: ${ids.size}`);
  return (m: Media) => {
    const id = ids.get(m.src);
    if (!id) throw new Error(`Media not seeded: ${m.src}`);
    return id;
  };
}

async function main() {
  console.log("Seeding Vala Waterproofing…");
  const mediaId = await seedMedia();

  const categoryIds = new Map<string, string>();
  for (const [i, c] of projectCategories.entries()) {
    const row = await prisma.projectCategory.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, sortOrder: i } });
    categoryIds.set(c.slug, row.id);
  }
  console.log(`  categories: ${categoryIds.size}`);

  const clientIds = new Map<string, string>();
  for (const [i, c] of clients.entries()) {
    const row = await prisma.client.upsert({ where: { slug: c.slug }, update: {}, create: { slug: c.slug, name: c.name, sortOrder: i } });
    clientIds.set(c.slug, row.id);
  }
  console.log(`  clients: ${clientIds.size}`);

  for (const [i, s] of services.entries()) {
    const exists = await prisma.service.findUnique({ where: { slug: s.slug }, select: { id: true } });
    if (exists) continue;
    await prisma.service.create({
      data: {
        slug: s.slug,
        title: s.title,
        shortTitle: s.shortTitle,
        group: s.group,
        summary: s.summary,
        overview: s.overview.join("\n\n"),
        problems: s.problems,
        solution: s.solution,
        methods: s.methods,
        scope: s.scope ?? [],
        materials: s.materials,
        applications: s.applications,
        heroImageId: mediaId(s.hero),
        images: { create: s.gallery.map((g, sortOrder) => ({ mediaId: mediaId(g), sortOrder })) },
        videos: {
          create: (s.videos ?? []).map((v, sortOrder) => ({
            url: v.src,
            title: v.title ?? null,
            description: v.description ?? null,
            posterId: v.poster ? mediaId(v.poster) : null,
            sortOrder,
          })),
        },
        sortOrder: i,
        published: true,
        seoTitle: s.seoTitle,
        seoDescription: s.seoDescription,
      },
    });
  }
  // Services Vala asked to remove: unpublish them if an older seed created them.
  const retired = await prisma.service.updateMany({ where: { slug: { in: Object.keys(retiredServiceSlugs) }, published: true }, data: { published: false } });
  console.log(`  services: ${services.length}${retired.count ? ` (${retired.count} retired service(s) unpublished)` : ""}`);

  for (const [i, ind] of industries.entries()) {
    await prisma.industry.upsert({
      where: { slug: ind.slug },
      update: {},
      create: {
        slug: ind.slug,
        name: ind.name,
        summary: ind.summary,
        description: ind.description,
        applications: ind.applications,
        imageId: mediaId(ind.image),
        sortOrder: i,
        services: { connect: ind.serviceSlugs.map((slug) => ({ slug })) },
      },
    });
  }
  console.log(`  industries: ${industries.length}`);

  const allProjects = [
    ...portfolioProjects.map((p) => ({ ...p, published: true })),
    ...projects.map((p) => ({ ...p, published: true })),
    ...draftProjects.map((p) => ({ ...p, published: false, cover: null, images: [] as Media[] })),
  ];
  for (const [i, p] of allProjects.entries()) {
    const exists = await prisma.project.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (exists) continue;
    await prisma.project.create({
      data: {
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        description: p.description.join("\n\n"),
        clientId: p.client ? clientIds.get(p.client.slug)! : null,
        location: p.location ?? null,
        scope: p.scope,
        challenges: p.challenges ?? null,
        solution: p.solution ?? null,
        results: p.results ?? null,
        workExecuted: p.workExecuted ?? null,
        purpose: p.purpose ?? null,
        videoUrl: p.video?.src ?? null,
        videoPosterId: p.video?.poster ? mediaId(p.video.poster) : null,
        videoTitle: p.video?.title ?? null,
        workItems: p.workItems?.length
          ? p.workItems.map((w) => ({
              title: w.title,
              category: w.category ?? null,
              workExecuted: w.workExecuted ?? null,
              description: w.description,
              ...(w.highlight ? { highlight: true } : {}),
              imageId: w.image ? mediaId(w.image) : null,
              videoUrl: w.video?.src ?? null,
              videoTitle: w.video?.title ?? null,
              videoPosterId: w.video?.poster ? mediaId(w.video.poster) : null,
            }))
          : undefined,
        categories: { create: p.categories.map((c) => ({ categoryId: categoryIds.get(c.slug)! })) },
        industryId: null,
        services: { connect: p.serviceSlugs.map((slug) => ({ slug })) },
        coverImageId: p.cover ? mediaId(p.cover) : null,
        images: {
          create: p.images.map((img, sortOrder) => ({ mediaId: mediaId(img), sortOrder, caption: "caption" in img ? (img.caption as string | null) : null })),
        },
        featured: p.featured,
        published: p.published,
        sortOrder: i,
        seoTitle: p.seoTitle ?? null,
        seoDescription: p.seoDescription ?? null,
      },
    });
  }
  console.log(`  projects: ${portfolioProjects.length + projects.length} published, ${draftProjects.length} drafts`);

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 12) throw new Error("SEED_ADMIN_PASSWORD must be at least 12 characters");
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (!existing) {
      await prisma.adminUser.create({
        data: { email, name: process.env.SEED_ADMIN_NAME?.trim() || "Vala Admin", role: "OWNER", passwordHash: await bcrypt.hash(password, 12) },
      });
      console.log(`  owner account created: ${email}`);
    } else {
      console.log(`  owner account exists: ${email}`);
    }
  } else if ((await prisma.adminUser.count()) === 0) {
    console.warn("  ⚠ No admin users. Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD and re-run to create the owner account.");
  }

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
