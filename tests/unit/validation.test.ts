import { describe, expect, it } from "vitest";
import { enquirySchema, isLikelySpam, MIN_FILL_MS, sanitizeText } from "@/lib/validation/enquiry";
import { clientFormSchema, formObject, parseServiceVideosForm, parseWorkItemsForm, projectFormSchema, serviceFormSchema } from "@/lib/validation/admin";
import { parseStoredWorkItems } from "@/lib/content/work-items";

const validEnquiry = {
  name: "Ramesh Patil",
  email: "Ramesh@Example.com ",
  phone: "+91 98200 12345",
  location: "Dadar",
  service: "terrace-waterproofing",
  message: "Terrace is leaking into the top floor flat.",
};

describe("sanitizeText", () => {
  it("strips control characters and collapses whitespace", () => {
    expect(sanitizeText("  Hello\u0000\u0007   world\t\t!  ")).toBe("Hello world !");
  });
  it("keeps newlines but limits blank lines", () => {
    expect(sanitizeText("a\n\n\n\nb")).toBe("a\n\nb");
  });
});

describe("enquirySchema", () => {
  it("accepts a valid enquiry and normalises email", () => {
    const r = enquirySchema.parse(validEnquiry);
    expect(r.email).toBe("ramesh@example.com");
    expect(r.service).toBe("terrace-waterproofing");
  });

  it("treats empty optional fields as undefined", () => {
    const r = enquirySchema.parse({ ...validEnquiry, location: "", service: "" });
    expect(r.location).toBeUndefined();
    expect(r.service).toBeUndefined();
  });

  it.each([
    ["name", "A"],
    ["email", "not-an-email"],
    ["phone", "12345"],
    ["phone", "abcdefghijk"],
    ["message", "short"],
  ])("rejects invalid %s (%s)", (field, value) => {
    const r = enquirySchema.safeParse({ ...validEnquiry, [field]: value });
    expect(r.success).toBe(false);
  });

  it("rejects overlong messages", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, message: "x".repeat(3001) }).success).toBe(false);
  });

  it("accepts Indian numbers without country code", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, phone: "9820012345" }).success).toBe(true);
  });
});

describe("isLikelySpam", () => {
  const now = 1_000_000;
  it("flags a filled honeypot", () => {
    expect(isLikelySpam({ website: "http://spam.example", startedAt: now - 60_000 }, now)).toBe(true);
  });
  it("flags submissions faster than the minimum fill time", () => {
    expect(isLikelySpam({ startedAt: now - (MIN_FILL_MS - 1) }, now)).toBe(true);
  });
  it("accepts normal submissions", () => {
    expect(isLikelySpam({ website: "", startedAt: now - 30_000 }, now)).toBe(false);
  });
  it("accepts no-JS submissions without a start time", () => {
    expect(isLikelySpam({ website: "" }, now)).toBe(false);
  });
});

describe("admin form schemas", () => {
  const baseService = {
    title: "Podium Waterproofing",
    shortTitle: "Podium",
    group: "Waterproofing",
    summary: "Waterproofing for podium slabs.",
    overview: "Some overview text.",
    solution: "Membrane with protection screed.",
    methods: "Prepare\nPrime\nApply",
    galleryIds: [],
  };

  it("derives the slug from the title when empty", () => {
    const r = serviceFormSchema.parse({ ...baseService, slug: "" });
    expect(r.slug).toBe("podium-waterproofing");
    expect(r.methods).toEqual(["Prepare", "Prime", "Apply"]);
    expect(r.published).toBe(false);
  });

  it("rejects invalid slugs", () => {
    expect(serviceFormSchema.safeParse({ ...baseService, slug: "Bad Slug!" }).success).toBe(false);
  });

  it("accepts a 'Work includes' list and an empty technical solution", () => {
    const r = serviceFormSchema.safeParse({ ...baseService, scope: "Floor tile installation\nTerrace tile installation", solution: "" });
    expect(r.success).toBe(true);
    expect(r.success && r.data.scope).toEqual(["Floor tile installation", "Terrace tile installation"]);
    expect(r.success && r.data.solution).toBe("");
  });

  it("working method steps are optional (the page hides the section when empty)", () => {
    const r = serviceFormSchema.safeParse({ ...baseService, methods: "" });
    expect(r.success).toBe(true);
    expect(r.success && r.data.methods).toEqual([]);
  });

  it("requires at least one project category and accepts an optional client", () => {
    const base = {
      title: "Warehouse roof",
      summary: "Roof waterproofing for a warehouse.",
      description: "Details of the project.",
      serviceIds: [],
      imageIds: [],
    };
    expect(projectFormSchema.safeParse({ ...base, categoryIds: [] }).success).toBe(false);
    const ok = projectFormSchema.parse({ ...base, categoryIds: ["ckabcdefghijklmnopqrstuvw"], clientId: "" });
    expect(ok.clientId).toBeNull();
    expect(ok.slug).toBe("warehouse-roof");
  });

  it("accepts project videos only as /videos/*.mp4 paths or https URLs", () => {
    const base = {
      title: "Video project",
      summary: "Project with a video of the work.",
      description: "Project overview paragraph.",
      serviceIds: [],
      imageIds: [],
      categoryIds: ["ckabcdefghijklmnopqrstuvw"],
    };
    const parse = (videoUrl: string) => projectFormSchema.safeParse({ ...base, videoUrl });
    expect(parse("/videos/wankhede-bitumen-roll-waterproofing.mp4").success).toBe(true);
    expect(parse("https://res.cloudinary.com/demo/video/upload/x.mp4").success).toBe(true);
    expect(parse("").success && projectFormSchema.parse({ ...base, videoUrl: "" }).videoUrl).toBeNull();
    expect(parse("javascript:alert(1)").success).toBe(false);
    expect(parse("http://insecure.example/x.mp4").success).toBe(false);
    expect(parse("/images/site/photo.jpg").success).toBe(false);
  });

  it("parses work-item slots, skipping blanks and keeping order", () => {
    const fd = new FormData();
    fd.append("workItems.0.title", "Terrace Waterproofing");
    fd.append("workItems.0.category", "Terrace Waterproofing");
    fd.append("workItems.0.description", "Terrace surface preparation and waterproofing treatment.");
    fd.append("workItems.0.imageId", "ckabcdefghijklmnopqrstuvw");
    fd.append("workItems.1.title", "");
    fd.append("workItems.1.description", "");
    fd.append("workItems.2.title", "Brickbat Coba Work");
    fd.append("workItems.2.description", "Laying brickbat pieces with waterproofing treatment.");
    fd.append("workItems.2.highlight", "on");
    fd.append("workItems.2.imageId", "not-a-valid-id");
    const r = parseWorkItemsForm(fd);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.items.map((i) => i.title)).toEqual(["Terrace Waterproofing", "Brickbat Coba Work"]);
      expect(r.items[1].highlight).toBe(true);
      expect(r.items[0].imageId).toBe("ckabcdefghijklmnopqrstuvw");
      expect(r.items[1].imageId).toBeNull();
    }
  });

  it("accepts a per-item video and rejects unsafe item video URLs", () => {
    const make = (videoUrl: string) => {
      const fd = new FormData();
      fd.append("workItems.0.title", "Brickbat Coba Work");
      fd.append("workItems.0.description", "Laying brickbat pieces with waterproofing treatment.");
      fd.append("workItems.0.videoUrl", videoUrl);
      fd.append("workItems.0.videoTitle", "Brickbat Coba Waterproofing – Project in Action");
      fd.append("workItems.0.videoPosterId", "ckabcdefghijklmnopqrstuvw");
      return parseWorkItemsForm(fd);
    };
    const good = make("/videos/kalpataru-brickbat-coba-waterproofing.mp4");
    expect(good.ok && good.items[0].videoUrl).toBe("/videos/kalpataru-brickbat-coba-waterproofing.mp4");
    expect(good.ok && good.items[0].videoPosterId).toBe("ckabcdefghijklmnopqrstuvw");
    expect(make("javascript:alert(1)").ok).toBe(false);
    expect(make("/images/site/photo.jpg").ok).toBe(false);
  });

  it("service video slots keep their order, skip empty slots and reject unsafe URLs", () => {
    const fd = new FormData();
    fd.append("videos.0.url", "/videos/mangalore-tile-roof-cleaning.mp4");
    fd.append("videos.0.title", "Roof Cleaning & Preparation");
    fd.append("videos.1.url", "");
    fd.append("videos.2.url", "/videos/mangalore-tile-roof-completed.mp4");
    fd.append("videos.2.title", "Completed Waterproofing Work");
    fd.append("videos.2.posterId", "ckabcdefghijklmnopqrstuvw");
    const r = parseServiceVideosForm(fd);
    expect(r.ok && r.videos.map((v) => v.title)).toEqual(["Roof Cleaning & Preparation", "Completed Waterproofing Work"]);
    expect(r.ok && r.videos[1].posterId).toBe("ckabcdefghijklmnopqrstuvw");
    const bad = new FormData();
    bad.append("videos.0.url", "javascript:alert(1)");
    expect(parseServiceVideosForm(bad).ok).toBe(false);
  });

  it("rejects a work item without a proper description", () => {
    const fd = new FormData();
    fd.append("workItems.0.title", "Flooring");
    fd.append("workItems.0.description", "short");
    expect(parseWorkItemsForm(fd).ok).toBe(false);
  });

  it("treats malformed stored work items as none", () => {
    expect(parseStoredWorkItems({ not: "an array" })).toEqual([]);
    expect(parseStoredWorkItems(null)).toEqual([]);
  });

  it("client schema derives slug and rejects non-http websites", () => {
    expect(clientFormSchema.parse({ name: "Shree Ram Builders", website: "" }).slug).toBe("shree-ram-builders");
    expect(clientFormSchema.safeParse({ name: "X Co", website: "javascript:alert(1)" }).success).toBe(false);
    expect(clientFormSchema.parse({ name: "X Co", website: "https://example.com" }).website).toBe("https://example.com");
  });

  it("formObject collects repeated fields and ignores action metadata", () => {
    const fd = new FormData();
    fd.append("$ACTION_ID_abc", "");
    fd.append("title", "X");
    fd.append("galleryIds", "a");
    fd.append("galleryIds", "b");
    expect(formObject(fd, ["galleryIds", "serviceIds"])).toEqual({ title: "X", galleryIds: ["a", "b"], serviceIds: [] });
  });
});
