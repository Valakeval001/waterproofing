import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { retiredServiceSlugs, portfolioProjects, clients, draftProjects, industries, media, productBrands, projectCategories, projects, services, siteSettings, testimonials } from "@/lib/content/seed-data";
import { editorialLayout } from "@/lib/editorial-layout";
import { mergeSettings, settingsKeys, settingsSchemas } from "@/lib/content/settings";
import { paragraphs, slugify, telHref, whatsappHref } from "@/lib/utils";

const publicDir = path.resolve(__dirname, "../../public");

describe("verified seed content", () => {
  it("every media file exists on disk with alt text", () => {
    for (const m of Object.values(media)) {
      expect(existsSync(path.join(publicDir, m.src)), m.src).toBe(true);
      expect(m.alt.length).toBeGreaterThan(10);
    }
  });

  it("uses unique slugs", () => {
    const unique = (xs: string[]) => new Set(xs).size === xs.length;
    expect(unique(services.map((s) => s.slug))).toBe(true);
    expect(unique([...portfolioProjects, ...projects, ...draftProjects].map((p) => p.slug))).toBe(true);
    expect(unique(clients.map((c) => c.slug))).toBe(true);
    expect(unique(industries.map((i) => i.slug))).toBe(true);
  });

  it("only references services that exist", () => {
    const slugs = new Set(services.map((s) => s.slug));
    for (const ref of [...industries.flatMap((i) => i.serviceSlugs), ...[...portfolioProjects, ...projects].flatMap((p) => p.serviceSlugs)]) {
      expect(slugs.has(ref), ref).toBe(true);
    }
  });

  it("labels imagery by folder: own photos unlabelled, stock always flagged and licensed stock credited", () => {
    for (const m of Object.values(media)) {
      if (m.src.startsWith("/images/site/")) expect(m.representative, m.src).toBeFalsy();
      else expect(m.representative, m.src).toBe(true);
      if (m.src.startsWith("/images/illustrative/")) expect(m.credit, m.src).toMatch(/^Unsplash License — .+ — https:\/\/unsplash\.com\/photos\//);
    }
  });

  it("client projects use the agreed URLs, valid categories and no invented details", () => {
    expect(portfolioProjects.map((p) => p.slug).sort()).toEqual(["kalpataru-civil-waterproofing", "painterior", "wankhede-stadium"]);
    // Corrected by Vala: Wankhede Stadium is experience (a venue), not a client company.
    expect(clients.map((c) => c.slug)).not.toContain("wankhede-construction");
    expect(portfolioProjects.find((p) => p.slug === "wankhede-stadium")!.client).toBeNull();
    const catSlugs = new Set(projectCategories.map((c) => c.slug));
    for (const p of [...portfolioProjects, ...projects, ...draftProjects]) {
      expect(p.categories.length, p.slug).toBeGreaterThan(0);
      for (const c of p.categories) expect(catSlugs.has(c.slug), `${p.slug}: ${c.slug}`).toBe(true);
    }
    for (const p of portfolioProjects) {
      if (p.client) expect(p.client.logo, `${p.slug}: no invented logos`).toBeFalsy();
      expect([p.completedYear, p.results, p.challenges].every((v) => v == null), `${p.slug}: no unverified details`).toBe(true);
      expect(p.seoTitle && p.seoTitle.length <= 70, `${p.slug} seoTitle`).toBeTruthy();
      expect(p.seoDescription && p.seoDescription.length <= 170, `${p.slug} seoDescription`).toBeTruthy();
      expect(`${p.summary} ${p.description.join(" ")}`).not.toMatch(/partner|subsidiar|official contractor/i);
    }
  });

  it("project videos exist, are attached only to the right project, and use a real frame as poster", () => {
    const withVideo = [...portfolioProjects, ...projects].filter((p) => p.video);
    expect(withVideo.map((p) => p.slug)).toEqual(["wankhede-stadium"]);
    for (const p of withVideo) {
      expect(existsSync(path.join(publicDir, p.video!.src)), p.video!.src).toBe(true);
      expect(p.video!.poster, `${p.slug}: poster`).toBeTruthy();
      expect(p.video!.poster!.representative, `${p.slug}: poster must be real footage`).toBeFalsy();
      expect(existsSync(path.join(publicDir, p.video!.poster!.src))).toBe(true);
    }
    const wk = withVideo.find((p) => p.slug === "wankhede-stadium")!;
    expect(wk.workExecuted).toBe("Bitumen Roll Waterproofing");
    expect(wk.categories.map((c) => c.slug)).toEqual(["waterproofing"]);
    expect(wk.scope).toEqual([
      "Surface preparation",
      "Application of bituminous waterproofing membrane rolls",
      "Proper joint overlapping",
      "Sealing and finishing",
    ]);
  });

  it("Kalpataru lists its work items in order with real photos and no invented specs or brands", () => {
    const kp = portfolioProjects.find((p) => p.slug === "kalpataru-civil-waterproofing")!;
    expect(kp.workItems!.map((w) => w.title)).toEqual(["Terrace Waterproofing", "Brickbat Coba Work", "External Flooring & Paver Block Work"]);
    expect(kp.workItems!.map((w) => !!w.highlight)).toEqual([false, true, false]);
    expect(kp.workItems![0].workExecuted).toBe("Brickbat Coba Work and Terrace Waterproofing");
    expect(kp.workItems![2].category).toBe("Civil & External Development");
    for (const w of kp.workItems!) {
      if (w.image) expect(w.image.representative, w.title).toBeFalsy();
      expect(`${w.description} ${w.workExecuted ?? ""}`).not.toMatch(/\b(sika|asian paints|dr\.? fixit|\d+\s?(mm|cm|kg|years?))\b/i);
    }
    // Two separate videos, each under its own work item
    const [terrace, brickbat] = kp.workItems!;
    expect(terrace.video!.src).toBe("/videos/kalpataru-terrace-waterproofing.mp4");
    expect(terrace.video!.title).toBe("Terrace Waterproofing – Project in Action");
    expect(brickbat.video!.src).toBe("/videos/kalpataru-brickbat-coba-waterproofing.mp4");
    expect(brickbat.video!.title).toBe("Brickbat Coba Waterproofing – Project in Action");
    expect(kp.workItems![2].video ?? null).toBeNull();
    for (const v of [terrace.video!, brickbat.video!]) {
      expect(existsSync(path.join(publicDir, v.src)), v.src).toBe(true);
      expect(v.poster!.representative).toBeFalsy();
      expect(existsSync(path.join(publicDir, v.poster!.src)), v.poster!.src).toBe(true);
    }
    expect(terrace.video!.poster!.src).not.toBe(brickbat.video!.poster!.src);
    // Other projects are untouched by these fields
    for (const p of [...portfolioProjects, ...projects].filter((x) => x.slug !== kp.slug)) expect(p.workItems ?? [], p.slug).toEqual([]);
  });

  describe("service catalogue (Vala, 2026-12-06)", () => {
    const bySlug = (slug: string) => services.find((x) => x.slug === slug)!;
    const group = (g: string) => services.filter((x) => x.group === g).map((x) => x.slug);
    const file = (m: { src: string }) => m.src.split("/").pop();

    it("Waterproofing has exactly five services, in order", () => {
      expect(group("Waterproofing")).toEqual([
        "terrace-waterproofing",
        "brickbat-coba-waterproofing",
        "metal-cement-sheet-roof-waterproofing",
        "mangalore-tile-roof-waterproofing",
        "basement-waterproofing",
      ]);
    });

    it("Coatings & Industrial: Industrial Shed plus the five coating services, in order (Heat Proofing removed)", () => {
      expect(group("Coatings & Industrial")).toEqual([
        "industrial-shed-waterproofing",
        "residential-coating",
        "epoxy-coating",
        "pidilite-coating-solutions",
        "thermal-coating",
        "damp-proofing",
      ]);
      expect(["residential-coating", "epoxy-coating", "pidilite-coating-solutions", "thermal-coating", "damp-proofing"].map((s) => bySlug(s).title)).toEqual([
        "Residential Coating",
        "Epoxy Coating",
        "Pidilite Coating Solutions",
        "Thermal Coating",
        "Damp Proofing",
      ]);
      expect(services.some((x) => x.slug === "heat-proofing-thermal-coating")).toBe(false);
      expect(retiredServiceSlugs["heat-proofing-thermal-coating"]).toBe("/services/thermal-coating");
      expect(file(bySlug("thermal-coating").hero)).toBe("thermal-coating-torch-applied-roll.jpg");
      expect(file(bySlug("industrial-shed-waterproofing").hero)).toBe("industrial-roof-coating.jpg");
    });

    it("coating services use Vala's supplied photos (labelled until their origin is confirmed), each once", () => {
      const coating = ["residential-coating", "epoxy-coating", "pidilite-coating-solutions", "thermal-coating", "damp-proofing"].map(bySlug);
      const all = coating.flatMap((s) => [s.hero, ...s.gallery]);
      expect(all.every((m) => m.representative)).toBe(true);
      expect(new Set(all.map((m) => m.src)).size).toBe(all.length);
      expect(coating.every((s) => s.methods.length === 0)).toBe(true); // no invented working methods
    });

    it("lists the four products/brands Vala uses, separately from services", () => {
      expect(productBrands.map((p) => [p.brand, p.product ?? null])).toEqual([
        ["Sika", null],
        ["Asian Paints", "Damp Proof"],
        ["Dr. Fixit", "Raincoat"],
        ["Sunanda", null],
      ]);
      expect(services.some((s) => productBrands.some((p) => s.title === p.brand))).toBe(false);
    });

    it("Civil, Construction & Renovation is a separate category with exactly five services, in order", () => {
      expect([...new Set(services.map((s) => s.group))]).toEqual(["Waterproofing", "Coatings & Industrial", "Roofing", "Civil, Construction & Renovation"]);
      const civil = services.filter((s) => s.group === "Civil, Construction & Renovation");
      expect(civil.map((s) => s.title)).toEqual([
        "Tiles & Flooring Work",
        "Interior & Exterior Painting",
        "Building & Home Repairs",
        "Civil Construction & Renovation",
        "Terrace & Floor Renovation",
      ]);
      // Each has Vala's four "Work includes" items, and nothing invented (no methods, materials or solution text).
      expect(civil.every((s) => s.scope?.length === 4 && s.methods.length === 0 && s.materials.length === 0 && s.solution === "")).toBe(true);
      expect(bySlug("tiles-flooring-work").scope).toEqual(["Floor tile installation", "Room and hall tile fitting", "Terrace tile installation", "Tile alignment, grouting and finishing"]);
    });

    it("civil services use only civil/renovation imagery; anything not Vala's own is labelled", () => {
      const civil = services.filter((s) => s.group === "Civil, Construction & Renovation");
      const imgs = civil.flatMap((s) => [s.hero, ...s.gallery]);
      // Only the Kalpataru paver photo is a confirmed Vala site photo; everything else carries a label.
      expect(imgs.filter((m) => !m.representative).map(file)).toEqual(["kalpataru-paver-block-flooring.jpg"]);
      // No waterproofing / roofing photos reused here.
      const otherGroups = new Set(services.filter((s) => s.group !== "Civil, Construction & Renovation").flatMap((s) => [s.hero, ...s.gallery]).map((m) => m.src));
      expect(imgs.filter((m) => otherGroups.has(m.src))).toEqual([]);
    });

    it("Roofing has exactly two services", () => {
      expect(group("Roofing")).toEqual(["gi-ppgi-metal-roofing-sheets", "clay-mangalore-roof-tiles"]);
      expect(bySlug("gi-ppgi-metal-roofing-sheets").title).toBe("GI / PPGI Metal Roofing Installation");
      expect(bySlug("clay-mangalore-roof-tiles").title).toBe("Clay & Mangalore Roof Tiles");
    });

    it("keeps the specified existing images", () => {
      expect(file(bySlug("terrace-waterproofing").hero)).toBe("membrane-rolls-terrace.jpg");
      expect(file(bySlug("brickbat-coba-waterproofing").hero)).toBe("kalpataru-brickbat-coba-poster.jpg");
      expect(file(bySlug("basement-waterproofing").hero)).toBe("basement-waterproofing-site.jpg");
      expect(file(bySlug("gi-ppgi-metal-roofing-sheets").hero)).toBe("metal-roof-overview.jpg");
      expect(file(bySlug("clay-mangalore-roof-tiles").hero)).toBe("tile-roof-installation-crew.jpg");
      expect(bySlug("metal-cement-sheet-roof-waterproofing").gallery.map(file)).toEqual([
        "metal-sheet-roof-waterproofing-1.jpg",
        "metal-sheet-roof-waterproofing-2.jpg",
      ]);
      expect(bySlug("mangalore-tile-roof-waterproofing").hero.representative).toBeFalsy();
    });

    it("attaches the right videos, in the required order", () => {
      const vids = (slug: string) => (bySlug(slug).videos ?? []).map((v) => [file(v), v.title]);
      expect(vids("terrace-waterproofing").map((v) => v[0])).toEqual(["kalpataru-terrace-waterproofing.mp4"]);
      expect(vids("brickbat-coba-waterproofing").map((v) => v[0])).toEqual(["kalpataru-brickbat-coba-waterproofing.mp4"]);
      expect(vids("metal-cement-sheet-roof-waterproofing").map((v) => v[0])).toEqual(["metal-cement-sheet-roof-waterproofing.mp4"]);
      expect(vids("mangalore-tile-roof-waterproofing")).toEqual([
        ["mangalore-tile-roof-cleaning.mp4", "Roof Cleaning & Preparation"],
        ["mangalore-tile-roof-completed.mp4", "Completed Waterproofing Work"],
      ]);
      expect(vids("gi-ppgi-metal-roofing-sheets")).toEqual([
        ["metal-roofing-installation-process.mp4", "Metal Roofing – Installation Process"],
        ["metal-roofing-completed.mp4", "Completed Metal Roofing Work"],
      ]);
      expect(vids("clay-mangalore-roof-tiles")).toEqual([]);
      expect(vids("basement-waterproofing")).toEqual([]);
    });

    it("every service video and poster exists, posters are real footage, no video is reused within a service", () => {
      for (const sv of services) {
        const srcs = (sv.videos ?? []).map((v) => v.src);
        expect(new Set(srcs).size, sv.slug).toBe(srcs.length);
        for (const v of sv.videos ?? []) {
          expect(existsSync(path.join(publicDir, v.src)), v.src).toBe(true);
          expect(v.poster, `${sv.slug} poster`).toBeTruthy();
          expect(v.poster!.representative, `${sv.slug} poster`).toBeFalsy();
          expect(existsSync(path.join(publicDir, v.poster!.src)), v.poster!.src).toBe(true);
        }
      }
    });

    it("retired services are gone and nothing links to them", () => {
      for (const slug of Object.keys(retiredServiceSlugs)) {
        expect(services.some((x) => x.slug === slug), slug).toBe(false);
        for (const ref of [...industries, ...portfolioProjects, ...projects].flatMap((x) => x.serviceSlugs)) expect(ref).not.toBe(slug);
      }
    });
  });

  it("never presents stock imagery as Vala project photographs", () => {
    for (const p of projects) {
      expect(p.cover.representative, p.slug).toBeFalsy();
      for (const img of p.images) expect(img.representative, `${p.slug}: ${img.src}`).toBeFalsy();
    }
  });

  it("built-in content fits the admin form limits (so every item can be edited and saved)", () => {
    for (const x of [...services, ...portfolioProjects, ...projects]) {
      expect(x.seoTitle?.length ?? 0, `${x.slug} seoTitle`).toBeLessThanOrEqual(70);
      expect(x.seoDescription?.length ?? 0, `${x.slug} seoDescription`).toBeLessThanOrEqual(170);
      expect(x.summary.length, `${x.slug} summary`).toBeLessThanOrEqual(300);
    }
  });

  it("does not ship fabricated testimonials", () => {
    expect(testimonials).toHaveLength(0);
  });

  it("baseline settings satisfy the admin schemas", () => {
    for (const key of settingsKeys) {
      const r = settingsSchemas[key].safeParse(siteSettings[key]);
      expect(r.success, `${key}: ${!r.success && r.error.message}`).toBe(true);
    }
  });
});

describe("mergeSettings", () => {
  it("applies valid overrides and ignores invalid or unknown keys", () => {
    const merged = mergeSettings(siteSettings, [
      { key: "social", value: { linkedin: "", facebook: "https://facebook.com/vala", instagram: null, youtube: null } },
      { key: "contact", value: { phones: "not-an-array" } },
      { key: "unknown", value: 1 },
    ]);
    expect(merged.social.facebook).toBe("https://facebook.com/vala");
    expect(merged.social.linkedin).toBeNull();
    expect(merged.contact).toEqual(siteSettings.contact);
  });

  it("does not mutate the defaults", () => {
    mergeSettings(siteSettings, [{ key: "company", value: { ...siteSettings.company, name: "Changed" } }]);
    expect(siteSettings.company.name).toBe("Vala Waterproofing");
  });
});

describe("editorialLayout", () => {
  it("follows the row rhythm and evens out short final rows", () => {
    expect(editorialLayout(2)).toEqual(["large", "small"]);
    expect(editorialLayout(3)).toEqual(["large", "small", "full"]);
    expect(editorialLayout(4)).toEqual(["large", "small", "half", "half"]);
    expect(editorialLayout(7)).toEqual(["large", "small", "third", "third", "third", "small", "large"]);
    expect(editorialLayout(0)).toEqual([]);
  });

  it("fills every row of the 6-column grid exactly", () => {
    const span = { large: 4, small: 2, third: 2, half: 3, full: 6 } as const;
    for (let n = 1; n <= 20; n++) {
      const total = editorialLayout(n).reduce((sum, s) => sum + span[s], 0);
      expect(total % 6, `n=${n}`).toBe(0);
    }
  });
});

describe("utils", () => {
  it("slugify", () => {
    expect(slugify("GI / PPGI Metal Roofing & Sheets")).toBe("gi-ppgi-metal-roofing-and-sheets");
    expect(slugify("  Café   Roofs  ")).toBe("cafe-roofs");
  });
  it("tel and WhatsApp links", () => {
    expect(telHref("+91 97370 75606")).toBe("tel:+919737075606");
    expect(whatsappHref("91 97370-75606", "Hi there")).toBe("https://wa.me/919737075606?text=Hi%20there");
  });
  it("paragraphs splits on blank lines", () => {
    expect(paragraphs("one\nline\n\n  two  \n\n\n")).toEqual(["one line", "two"]);
  });
});
