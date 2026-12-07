/**
 * VERIFIED BASELINE CONTENT
 * -------------------------------------------------------------------------
 * Everything in this file is taken from the previous Vala Waterproofing website
 * (services, working methods, materials, contact details, experience claims) or is
 * neutral descriptive copy about those services.
 *
 * This module is used two ways:
 *   1. `prisma/seed.ts` loads it into PostgreSQL.
 *   2. The public site falls back to it if the database is unreachable.
 *
 * Rules: no invented years, statistics, clients, certifications or testimonials.
 * Items marked `DRAFT` in comments need confirmation from Vala before launch.
 */
import type { ClientRef, Industry, Media, Project, Service, SiteSettings, Testimonial } from "./types";

// ---------------------------------------------------------------------------
// Media library
// ---------------------------------------------------------------------------

/** Photographs from Vala's own sites (from the previous website's work gallery). */
const site = (file: string, alt: string, width: number, height: number): Media => ({
  src: `/images/site/${file}`,
  alt,
  width,
  height,
});

/** Third-party / stock imagery from the previous site. Labelled as representative. */
const ref = (file: string, alt: string, width: number, height: number): Media => ({
  src: `/images/reference/${file}`,
  alt,
  width,
  height,
  representative: true,
});

/** Licensed stock (Unsplash License). Illustrative only — see docs/IMAGE-CREDITS.md. */
const illus = (file: string, alt: string, width: number, height: number, photographer: string, id: string): Media => ({
  src: `/images/illustrative/${file}`,
  alt,
  width,
  height,
  representative: true,
  credit: `Unsplash License — ${photographer} — https://unsplash.com/photos/${id}`,
});

export const media = {
  // Vala site photographs
  appRoofMumbai: site("app-membrane-roof-mumbai.jpg", "Bitumen APP membrane waterproofing on a sloped roof in Mumbai", 1280, 574),
  appSlopedRoof: site("app-membrane-sloped-roof.jpg", "Sloped roof finished with APP membrane waterproofing", 1600, 718),
  cementSheetMembrane: site("cement-sheet-membrane-treatment.jpg", "Cement roof sheets coated with bitumen APP membrane waterproofing", 574, 1280),
  silverCoating: site("membrane-silver-coating.jpg", "Silver protective coating applied over APP membrane waterproofing", 574, 1280),
  basementSite: site("basement-waterproofing-site.jpg", "Basement waterproofing work in progress on site", 960, 1280),
  tileCloseup: site("clay-tile-roof-closeup.jpg", "Close-up of a newly installed clay roof tile surface", 720, 1280),
  tileDetail: site("clay-tile-roof-detail.jpg", "Clay roof tiles laid in pattern on a sloped roof", 900, 1600),
  tileBuilding: site("mangalore-tile-roof-building.jpg", "Building with a completed Mangalore tile roof", 1280, 720),
  tileCrew: site("tile-roof-installation-crew.jpg", "Vala crew installing clay roof tiles on a sloped roof", 1600, 900),
  membraneUnderlay: site("membrane-underlay-before-tiling.jpg", "Membrane roll underlay and framework being fixed before roof tiling", 1600, 900),
  metalSiteView: site("metal-roofing-site-view.jpg", "Rooftop view of a GI / PPGI metal roofing site", 1280, 960),
  wankhedeBitumenFrame: site(
    "wankhede-bitumen-roll-poster.jpg",
    "Torch-applied bitumen membrane roll being laid with overlapping joints during waterproofing at Wankhede Stadium",
    1280,
    722,
  ),
  kalpataruTerraceFrame: site(
    "kalpataru-terrace-waterproofing-poster.jpg",
    "Waterproofing membrane rolls being torch-applied on a terrace at the Kalpataru project",
    478,
    850,
  ),
  kalpataruBrickbatFrame: site(
    "kalpataru-brickbat-coba-poster.jpg",
    "Crew laying brickbat coba with level pegs for slope on a terrace at the Kalpataru project",
    478,
    850,
  ),
  metalSheetRoof1: site("metal-sheet-roof-waterproofing-1.jpg", "Sheet roof covered with waterproofing membrane, with a crew member on site in Mumbai", 1677, 754),
  metalSheetRoof2: site("metal-sheet-roof-waterproofing-2.jpg", "Waterproofed sheet roof edge with crew working in the background", 345, 763),
  metalSheetVideoFrame: site("metal-sheet-waterproofing-video-poster.jpg", "Waterproofing membrane applied over a corrugated sheet roof", 720, 1280),
  mangaloreCleaningFrame: site("mangalore-tile-cleaning-poster.jpg", "Mangalore tile roof during cleaning and preparation", 720, 1280),
  mangaloreCompletedFrame: site("mangalore-tile-completed-poster.jpg", "Completed Mangalore tile roof after the work", 720, 1280),
  metalInstallFrame: site("metal-roofing-installation-poster.jpg", "PPGI roofing sheets being fitted onto a steel roof frame", 478, 850),
  metalCompletedFrame: site("metal-roofing-completed-poster.jpg", "Completed metal sheet roof with ridge flashing", 576, 1024),
  kalpataruPavers: site("kalpataru-paver-block-flooring.jpg", "New paver blocks being laid along an external walkway at the Kalpataru project", 1119, 840),
  ppgiShed: site("ppgi-metal-roof-shed.jpg", "Shed roofed with blue PPGI profile sheets", 500, 500),

  // Representative imagery
  appTerrace: ref("app-membrane-terrace.jpg", "APP membrane laid across a terrace slab", 900, 600),
  appTorching: ref("app-membrane-torching.jpg", "Torch application of an APP membrane roll", 310, 206),
  torchMembrane: ref("torch-applied-membrane.jpg", "Torch-applied bituminous membrane being rolled out", 612, 408),
  liquidMembrane: ref("liquid-membrane-application.jpg", "Liquid waterproofing membrane being applied with a roller", 720, 404),
  membraneRolls: ref("membrane-rolls-terrace.jpg", "Waterproofing membrane rolls laid on a terrace", 1280, 854),
  terraceTorching: ref("terrace-membrane-torching.jpg", "Terrace membrane being torched into place", 1200, 660),
  membraneRoll: ref("membrane-roll-application.jpg", "Membrane roll application on a roof slab", 773, 441),
  roofCoating: ref("roof-coating-application.jpg", "Reflective coating being applied over a roof membrane", 1280, 854),
  basementDrainage: ref("basement-drainage-membrane.jpg", "Drainage membrane installed against a basement wall", 364, 356),
  heatBeforeAfter: ref("heat-reflective-before-after.jpg", "Roof before and after heat reflective coating", 553, 295),
  heatCoating: ref("heat-reflective-coating.jpg", "Heat reflective coating being applied to a roof", 480, 240),
  industrialCoating: ref("industrial-roof-coating.jpg", "Industrial metal roof receiving a protective coating", 1000, 563),
  industrialShed: ref("industrial-shed-roof.jpg", "Industrial shed roof during coating work", 800, 600),
  industrialCrew: ref("industrial-roof-crew.jpg", "Crew treating joints on an industrial metal roof", 1024, 536),
  corrugatedSheets: ref("corrugated-roof-sheets.jpg", "Corrugated metal roof sheets", 600, 405),
  metalOverview: ref("metal-roof-overview.jpg", "Large metal profile sheet roof", 1600, 900),
  clayTileRoof: ref("clay-tile-roof.jpg", "Clay tile roof", 500, 500),
  clayTileRidge: ref("clay-tile-roof-ridge.jpg", "Clay tile roof with ridge capping", 1280, 720),
  // Coating photos supplied by Vala (src/image/chamical work, plus damproof*.jpg). Their origin isn't
  // confirmed (several look web-sourced), so they stay labelled representative until Vala confirms
  // they are its own site photos; then switch these to site().
  residentialTerraceCoating: ref("residential-terrace-coating.jpg", "Applicators coating a residential terrace with a white protective coating", 549, 476),
  floorCoatingRoller: ref("floor-coating-roller.jpg", "Coating being rolled out evenly across a floor surface", 1280, 720),
  coatedTerraceSlab: ref("coated-terrace-slab.jpg", "Terrace slab finished with a grey protective coating", 1024, 768),
  whiteRoofCoating: ref("white-roof-coating.jpg", "Applicator spreading a white reflective coating across a roof", 1000, 750),
  whiteRoofCoatingSolar: ref("white-roof-coating-solar.jpg", "White roof coating being applied around rooftop solar panels", 1000, 750),
  terraceDampProof: ref("terrace-damp-proof-coating.jpg", "Crew applying a damp-proof coating to a terrace", 700, 619),
  terraceCoatingCrew: ref("terrace-coating-crew.jpg", "Two applicators brushing a protective coating onto a terrace", 500, 263),
  // Civil / renovation photos supplied by Vala (src/image/painting work.png, src/painting work.jpg).
  // Origin unconfirmed (they look web-sourced), so labelled representative until Vala confirms.
  ceilingSurfaceRepair: ref("ceiling-wall-surface-repair.jpg", "Two workers on a scaffold repairing and patching a ceiling surface", 1000, 671),
  facadeRenovation: ref("facade-renovation-platform.jpg", "Worker on a suspended platform renovating a multi-storey building facade", 1600, 1600),
  thermalTorchRoll: ref("thermal-coating-torch-applied-roll.jpg", "Bitumen membrane roll being torch-applied to a roof surface", 657, 360),

  // Illustrative imagery for client projects (licensed; not photographs of those projects)
  concreteCrew: illus("concrete-crew-elevated-slab.jpg", "Construction crew levelling a freshly poured concrete slab", 1800, 1200, "Acton Crawford", "A4xwAcZOAyo"),
  civilSiteAerial: illus("civil-site-aerial.jpg", "Aerial view of workers on a concrete building site", 1800, 1189, "Ricardo Gomez Angel", "7bzbyafVTYg"),
  concreteWorkers: illus("concrete-floor-workers.jpg", "Workers placing concrete beside a building wall", 1800, 1200, "Mélyna Côté", "NxwMP5V57Zg"),
  roofCoatingSpray: illus("roof-coating-spray.jpg", "Applicator in protective suit spraying a waterproof coating on a flat roof", 1800, 1200, "Ömer Haktan Bulut", "ce2r9sPR_9E"),
  bambooScaffoldHighrise: illus("highrise-bamboo-scaffolding.jpg", "Multi-storey concrete building under construction with bamboo scaffolding", 1800, 1200, "Design Hills", "hfI0pr6g4yw"),
  facadePaintingCrew: illus("wall-painting-crew.jpg", "Painters on ladders repainting a building exterior", 1800, 1200, "Ricky Singh", "BdsRtr03Wko"),
  scaffoldPainting: illus("scaffold-gable-painting.jpg", "Painter on scaffolding finishing an exterior wall", 1350, 1800, "Andrei Castanha", "6xp1lj3zax8"),
  wankhedeDay: illus("wankhede-stadium-day.jpg", "Wankhede Stadium, Mumbai, during a daytime match", 1800, 1350, "Zoshua Colah", "UvGtaCC1eVs"),
  wankhedeCanopy: illus("wankhede-stadium-canopy.jpg", "Wankhede Stadium's tensile canopy roof and stands, Mumbai", 1800, 924, "Ajay Parthasarathy", "I27kjbkwlAo"),
  ladderPainting: illus("facade-painting-ladder.jpg", "Painter on a ladder repainting a building facade", 1200, 1800, "Simon Lohmann", "jGuuX9DvLv0"),
} satisfies Record<string, Media>;

// ---------------------------------------------------------------------------
// Site settings
// ---------------------------------------------------------------------------

export const siteSettings: SiteSettings = {
  company: {
    name: "Vala Waterproofing",
    shortName: "VALA",
    tagline: "Protecting Structures. Building Confidence.",
    description:
      "Mumbai-based waterproofing and roofing contractor providing long-lasting solutions for residential, commercial and industrial projects.",
  },
  contact: {
    phones: ["+91 97370 75606", "+91 79842 62775"],
    email: "keval50582@gmail.com",
    whatsapp: "919737075606",
    street: "Zakaria Bunder Road",
    locality: "Cotton Green",
    city: "Mumbai",
    region: "Maharashtra",
    postalCode: "400003",
    country: "IN",
    mapQuery: "Zakaria Bunder Road, Cotton Green, Mumbai 400003",
    hours: null, // CMS: add office hours once confirmed
  },
  social: {
    linkedin: "https://www.linkedin.com/in/keval-a10341260/",
    // CMS: add company Facebook / Instagram / YouTube URLs when available.
    facebook: null,
    instagram: null,
    youtube: null,
  },
  home: {
    heroEyebrow: "Waterproofing · Roofing · Protective Coatings",
    heroTitle: "Protecting Structures. Building Confidence.",
    heroSubtitle:
      "Professional waterproofing, roofing and structural protection solutions for residential, commercial and industrial buildings, engineered for lasting performance through every monsoon.",
    introTitle: "A waterproofing contractor that starts with the cause, not the symptom.",
    introBody: [
      "Vala Waterproofing is a Mumbai-based professional waterproofing contractor providing long-lasting waterproofing and roofing solutions for residential, commercial and industrial projects.",
      "We specialise in identifying the root cause of leakage and applying the correct waterproofing system, using high-quality membranes, chemical coatings and modern waterproofing technologies.",
    ],
    approach: [
      "Inspect and identify the true source of water ingress",
      "Select the system that suits the substrate and exposure",
      "Execute with proper surface preparation and detailing",
      "Test before handover",
    ],
    experience: [
      "Waterproofing at Wankhede Stadium",
      "Projects in Goregaon",
      "Amazon godown (warehouse) projects",
      "Monsoon leakage specialists",
    ],
  },
  about: {
    intro: [
      "Vala Waterproofing is a Mumbai-based professional waterproofing contractor providing long-lasting waterproofing and roofing solutions for residential, commercial and industrial projects.",
      "We specialise in identifying the root cause of leakage and applying the correct waterproofing system using high-quality membranes, chemical coatings and modern waterproofing technologies.",
      "Our team is known for reliable workmanship, timely execution, and solutions designed for Indian weather and monsoon conditions.",
    ],
    // DRAFT — proposed wording; confirm with Vala and edit in Admin → Website content.
    vision:
      "To be the waterproofing and roofing partner that building owners, societies and industries in Mumbai rely on for dry, durable and well-protected structures.",
    // DRAFT — proposed wording; confirm with Vala.
    mission:
      "To diagnose every leakage problem at its source, recommend the right system for the structure, and execute it with careful workmanship that stands up to the monsoon year after year.",
    values: [
      { title: "Diagnosis first", body: "We find the cause of the leak before we recommend a solution." },
      { title: "Right system, right site", body: "Membrane, chemical or PU-based systems are selected to suit site conditions, not habit." },
      { title: "Workmanship", body: "Surface preparation, detailing and joint sealing are where waterproofing succeeds or fails." },
      { title: "Accountability", body: "Testing before handover and work warranty available on selected services." },
    ],
    methodology: [
      "Site inspection and identification of the moisture or leakage source",
      "Surface cleaning, crack preparation and repair",
      "Primer application for proper bonding",
      "Application of the selected membrane, coating or roofing system",
      "Joint, overlap and detail sealing",
      "Leakage / pond testing and final quality check",
    ],
    capabilities: [
      "Bitumen / APP membrane waterproofing (torch-applied)",
      "Chemical, cementitious and PU-based waterproofing systems",
      "Heat reflective / thermal roof coatings",
      "Industrial shed and metal roof waterproofing",
      "GI / PPGI metal roofing sheet installation",
      "Clay / Mangalore roof tile installation",
    ],
    quality:
      "Every system we install is only as good as its preparation. We clean and prepare surfaces, treat cracks and joints, apply primers for proper bonding, and test our work for leakage before handover. Work warranty is available on selected services.",
    // DRAFT — confirm safety practices with Vala.
    safety:
      "Roof and terrace work involves height, heat and hot-applied materials. We plan access, handle torch-applied membranes and chemicals with care, and keep work areas controlled so occupants and crews stay safe.",
  },
  whyChoose: [
    { title: "Root-cause diagnosis", body: "We identify where water is actually entering before recommending any treatment, so you pay for a fix, not a cover-up." },
    { title: "The right system for the site", body: "APP membrane, chemical, cementitious or PU-based: chosen according to substrate, exposure and site condition." },
    { title: "Quality materials", body: "High-quality membranes and chemical coatings, including trusted products such as Asian Paints and Sika systems." },
    { title: "Built for the monsoon", body: "Solutions designed for Indian weather and Mumbai's monsoon, from heavy rain to intense summer heat." },
    { title: "Timely, reliable execution", body: "A team known for reliable workmanship and timely execution, from preparation through to final detailing." },
    { title: "Tested & warranted", body: "Leakage and pond testing before handover, with work warranty available on selected services." },
  ],
  process: [
    { title: "Initial consultation", body: "Tell us about the leak, the structure and your timelines." },
    { title: "Site inspection", body: "We visit the site and trace the source of moisture or leakage." },
    { title: "Technical assessment", body: "We assess the substrate, cracks, joints, slopes and drainage." },
    { title: "Solution & quotation", body: "You receive a recommended system and a clear scope of work." },
    { title: "Project execution", body: "Surface preparation, application and detailing by our team." },
    { title: "Quality check & handover", body: "Leakage testing and final inspection before handover." },
  ],
};

// ---------------------------------------------------------------------------
// Services (all verified from the existing website)
// ---------------------------------------------------------------------------

export const services: Service[] = [
  // ---- Waterproofing group: exactly five services, as specified by Vala (2026-12-06) ----
  {
    slug: "terrace-waterproofing",
    title: "Terrace Waterproofing",
    shortTitle: "Terrace Waterproofing",
    group: "Waterproofing",
    summary:
      "Professional terrace waterproofing solutions using APP membrane and bituminous waterproofing systems to help prevent water seepage, leakage and moisture penetration in residential and commercial structures.",
    overview: [
      "Professional terrace waterproofing solutions using APP membrane and bituminous waterproofing systems to help prevent water seepage, leakage and moisture penetration in residential and commercial structures.",
      "Includes APP Membrane Waterproofing / Bitumen Waterproofing: torch-applied APP modified bitumen membrane rolls bonded to a prepared, primed surface, with overlaps and joints sealed to form a continuous waterproof layer.",
    ],
    problems: [
      "Ceiling dampness and leakage in top-floor units",
      "Cracks in terrace slabs and screeds",
      "Ponding water due to poor slopes",
      "Seepage at parapets, drains and pipe penetrations",
    ],
    solution:
      "The terrace is cleaned and prepared, cracks are treated and a primer is applied before APP membrane / bitumen rolls are torch-applied with sealed overlaps and joints. The terrace is tested for leakage before handover.",
    methods: [
      "Surface cleaning & preparation",
      "Crack filling",
      "Primer application",
      "Torch-applied APP membrane / bitumen rolls",
      "Overlap sealing & joint treatment",
      "Water pond / leakage testing",
    ],
    materials: ["APP modified bitumen membrane", "Bituminous waterproofing systems", "Bituminous primer"],
    applications: ["Residential terraces", "Commercial building roofs", "Society buildings"],
    hero: media.membraneRolls, // existing terrace image, kept as requested
    gallery: [media.terraceTorching, media.appTerrace],
    videos: [
      {
        src: "/videos/kalpataru-terrace-waterproofing.mp4",
        poster: media.kalpataruTerraceFrame,
        title: "Terrace Waterproofing – APP Membrane / Bitumen Rolls",
        description: "Torch application of APP membrane / bitumen rolls on a terrace at a Vala project site.",
      },
    ],
    seoTitle: "Terrace Waterproofing (APP Membrane / Bitumen) in Mumbai",
    seoDescription:
      "Terrace waterproofing with APP membrane and bituminous systems to prevent seepage and leakage in residential and commercial buildings. Vala Waterproofing, Mumbai.",
  },
  {
    slug: "brickbat-coba-waterproofing",
    title: "Brickbat Coba Waterproofing",
    shortTitle: "Brickbat Coba Waterproofing",
    group: "Waterproofing",
    summary:
      "Brickbat Coba waterproofing involves laying brickbat pieces with appropriate waterproofing treatment and slope formation to facilitate proper terrace drainage and help protect structures against water seepage.",
    overview: [
      "Brickbat Coba waterproofing involves laying brickbat pieces with appropriate waterproofing treatment and slope formation to facilitate proper terrace drainage and help protect structures against water seepage.",
    ],
    problems: ["Water seepage through terrace slabs", "Ponding water due to inadequate slope", "Poor terrace drainage"],
    solution:
      "Brickbat pieces are laid over the prepared terrace with appropriate waterproofing treatment, and the slope is formed towards the drainage points so water runs off the terrace.",
    methods: ["Terrace surface preparation", "Laying brickbat pieces", "Waterproofing treatment", "Slope formation towards drainage points", "Finishing"],
    materials: ["Brickbat pieces", "Waterproofing treatment"],
    applications: ["Terraces", "Flat roofs"],
    hero: media.kalpataruBrickbatFrame, // existing Brickbat Coba photograph, kept as-is
    gallery: [],
    videos: [
      {
        src: "/videos/kalpataru-brickbat-coba-waterproofing.mp4",
        poster: media.kalpataruBrickbatFrame,
        title: "Brickbat Coba Waterproofing – Work in Progress",
        description: "Brickbat pieces being laid with slope formation on a terrace at a Vala project site.",
      },
    ],
    seoTitle: "Brickbat Coba Waterproofing in Mumbai",
    seoDescription:
      "Brickbat Coba waterproofing with slope formation for proper terrace drainage and protection against water seepage. Vala Waterproofing, Mumbai.",
  },
  {
    slug: "metal-cement-sheet-roof-waterproofing",
    title: "Metal Sheet & Cement Sheet Roof Waterproofing",
    shortTitle: "Metal Sheet & Cement Sheet Roof Waterproofing",
    group: "Waterproofing",
    summary:
      "Waterproofing and leakage prevention solutions for metal sheet, GI sheet and cement sheet roofs, addressing joints, overlaps, fasteners and roof connections.",
    overview: [
      "Waterproofing and leakage prevention solutions for metal sheet, GI sheet and cement sheet roofs. The treatment addresses vulnerable areas such as joints, overlaps, fasteners and roof connections to help prevent water ingress.",
    ],
    problems: [
      "Leaks at sheet joints and overlaps",
      "Water ingress around fasteners",
      "Leakage at roof connections and ridges",
      "Cracked or ageing cement sheets",
    ],
    solution:
      "Vulnerable areas such as joints, overlaps, fasteners and roof connections are prepared and treated, and a waterproofing layer is applied over the sheet roof to help prevent water ingress.",
    methods: [
      "Roof inspection & leakage identification",
      "Surface cleaning & preparation",
      "Treatment of joints, overlaps & fasteners",
      "Waterproofing application over the sheet roof",
      "Final inspection",
    ],
    materials: ["Waterproofing membrane", "Sealants for joints and fasteners"],
    applications: ["Metal sheet roofs", "GI sheet roofs", "Cement sheet roofs", "Industrial sheds & warehouses"],
    hero: media.metalSheetRoof1,
    gallery: [media.metalSheetRoof1, media.metalSheetRoof2],
    videos: [
      {
        src: "/videos/metal-cement-sheet-roof-waterproofing.mp4",
        poster: media.metalSheetVideoFrame,
        title: "Sheet Roof Waterproofing – Completed Treatment",
        description: "A waterproofed sheet roof at a Vala project site.",
      },
    ],
    seoTitle: "Metal & Cement Sheet Roof Waterproofing in Mumbai",
    seoDescription:
      "Waterproofing for metal, GI and cement sheet roofs, treating joints, overlaps, fasteners and roof connections to prevent leaks. Vala Waterproofing, Mumbai.",
  },
  {
    slug: "mangalore-tile-roof-waterproofing",
    title: "Mangalore Tile Roof Waterproofing",
    shortTitle: "Mangalore Tile Roof Waterproofing",
    group: "Waterproofing",
    summary:
      "Waterproofing solutions for sloping Mangalore tile roofs, including roof cleaning, surface preparation and suitable waterproofing treatment.",
    overview: [
      "Waterproofing solutions for sloping Mangalore tile roofs. The process includes roof cleaning, surface preparation and suitable waterproofing treatment to help reduce water seepage and leakage through roof tiles and joints.",
    ],
    problems: ["Seepage through roof tiles", "Leakage at tile joints", "Dirt and debris build-up on sloping tile roofs"],
    solution:
      "The roof is cleaned and prepared first, then a suitable waterproofing treatment is carried out to help reduce seepage and leakage through the tiles and joints.",
    methods: ["Roof cleaning", "Surface preparation", "Waterproofing treatment", "Final inspection"],
    materials: [],
    applications: ["Sloping Mangalore tile roofs", "Residences, villas & bungalows", "Heritage buildings"],
    hero: media.tileBuilding, // existing Vala photograph of a Mangalore tile roof
    gallery: [media.mangaloreCleaningFrame, media.mangaloreCompletedFrame],
    // Order matters: cleaning & preparation first, completed work second.
    videos: [
      {
        src: "/videos/mangalore-tile-roof-cleaning.mp4",
        poster: media.mangaloreCleaningFrame,
        title: "Roof Cleaning & Preparation",
        description: "This video demonstrates the initial roof cleaning and preparation process.",
      },
      {
        src: "/videos/mangalore-tile-roof-completed.mp4",
        poster: media.mangaloreCompletedFrame,
        title: "Completed Waterproofing Work",
        description: "This video demonstrates the completed roofing work after the process.",
      },
    ],
    seoTitle: "Mangalore Tile Roof Waterproofing in Mumbai",
    seoDescription:
      "Mangalore tile roof waterproofing: roof cleaning, surface preparation and waterproofing treatment to reduce seepage through tiles and joints. Vala, Mumbai.",
  },
  {
    slug: "basement-waterproofing",
    title: "Basement Waterproofing",
    shortTitle: "Basement Waterproofing",
    group: "Waterproofing",
    summary: "Protects underground areas from dampness, leakage and structural damage caused by soil moisture and groundwater.",
    overview: [
      "Basement waterproofing protects underground areas from dampness, leakage and structural damage caused by soil moisture and groundwater.",
      "It works by sealing cracks, applying waterproof membranes or coatings, and managing water through proper drainage, keeping spaces dry, healthy and structurally safe over the long term.",
    ],
    problems: [
      "Groundwater seepage through walls and floors",
      "Dampness and fungal growth",
      "Water in lift pits and parking levels",
      "Cracks in retaining walls",
    ],
    solution:
      "After identifying the moisture source, cracks are sealed with chemical or cementitious compounds and a waterproofing membrane or coating is applied, supported by drainage and water-pressure control.",
    methods: [
      "Site inspection & moisture source identification",
      "Surface cleaning & crack preparation",
      "Crack sealing using chemical / cementitious compounds",
      "Waterproofing membrane or coating application",
      "Drainage support & water pressure control",
      "Final leakage testing & protection",
    ],
    materials: ["Chemical & cementitious crack sealing compounds", "Waterproof membranes", "Waterproof coatings"],
    applications: ["Residential basements", "Commercial buildings", "Parking areas", "Lift pits", "Foundations"],
    hero: media.basementSite,
    gallery: [media.basementDrainage],
    seoTitle: "Basement Waterproofing in Mumbai",
    seoDescription:
      "Basement, lift pit and parking waterproofing in Mumbai. Crack sealing, membranes and drainage control by Vala Waterproofing.",
  },
  {
    slug: "industrial-shed-waterproofing",
    title: "Industrial Shed Waterproofing",
    shortTitle: "Industrial Shed Waterproofing",
    group: "Coatings & Industrial",
    summary: "Prevents roof leakage, rust and heat damage on metal and GI sheet roofs of factories and warehouses.",
    overview: [
      "Industrial shed waterproofing prevents roof leakage, rust and heat damage in metal and GI sheet roofs.",
      "Applied on factory sheds, warehouses and industrial buildings, it seals joints and fasteners, protects against heavy rain and sunlight, extends roof life and improves indoor working conditions with low maintenance.",
    ],
    problems: [
      "Leaks at sheet overlaps, ridges and fasteners",
      "Rust and corrosion on GI sheets",
      "Heat build-up inside sheds and warehouses",
    ],
    solution:
      "The roof is inspected, cleaned and de-rusted; joints and fasteners are sealed; and a waterproofing or heat reflective coating is applied in multiple coats.",
    methods: [
      "Roof inspection & leakage identification",
      "Surface cleaning, rust removal & dust control",
      "Crack, joint & fastener sealing",
      "Primer application for strong bonding",
      "Waterproofing / heat reflective coating application",
      "Multiple coat layering for durability",
      "Final leakage testing & quality check",
    ],
    materials: ["Joint & fastener sealants", "Primers", "Waterproofing coatings", "Heat reflective coatings"],
    applications: ["Factory sheds", "Warehouses & godowns", "Industrial buildings"],
    hero: media.industrialCoating,
    gallery: [media.metalSiteView, media.industrialShed, media.industrialCrew],
    seoTitle: "Industrial Shed Roof Waterproofing in Mumbai",
    seoDescription:
      "Waterproofing and heat reflective coatings for industrial sheds, factories and warehouses. Joint, fastener and rust treatment by Vala Waterproofing.",
  },
  // ---- Coating services added by Vala (2026-12-07). Copy is Vala's own wording; no technical
  // specifications, methods or product claims beyond what Vala supplied. ----
  {
    slug: "residential-coating",
    title: "Residential Coating",
    shortTitle: "Residential Coating",
    group: "Coatings & Industrial",
    summary: "Protective coating solutions for residential buildings, walls and exterior surfaces.",
    overview: [
      "Protective coating solutions for residential buildings, walls and exterior surfaces.",
      "Treatments designed to improve surface protection and help prevent moisture penetration, dampness and weather-related deterioration.",
    ],
    problems: ["Moisture penetration", "Dampness", "Weather-related deterioration"],
    solution: "We inspect the surfaces first, then recommend and apply a coating suited to the building and its condition.",
    methods: [],
    materials: [],
    applications: ["Residential buildings", "Walls", "Exterior surfaces"],
    hero: media.residentialTerraceCoating,
    gallery: [],
    seoTitle: "Residential Coating in Mumbai",
    seoDescription:
      "Protective coatings for residential buildings, walls and exterior surfaces to help prevent moisture penetration, dampness and weather damage. Vala Waterproofing.",
  },
  {
    slug: "epoxy-coating",
    title: "Epoxy Coating",
    shortTitle: "Epoxy Coating",
    group: "Coatings & Industrial",
    summary: "Durable, protective and easy-to-maintain epoxy finishes for suitable floors and surfaces.",
    overview: [
      "Professional epoxy coating applications for suitable floors and surfaces, providing a durable, protective and easy-to-maintain finish for residential, commercial and industrial spaces.",
    ],
    problems: [],
    solution: "We inspect the floor or surface first to confirm it is suitable, then recommend and apply the right epoxy finish for the space.",
    methods: [],
    materials: [],
    applications: ["Residential spaces", "Commercial spaces", "Industrial spaces"],
    hero: media.floorCoatingRoller,
    gallery: [],
    seoTitle: "Epoxy Coating in Mumbai",
    seoDescription:
      "Epoxy coating for suitable floors and surfaces: a durable, protective, easy-to-maintain finish for residential, commercial and industrial spaces. Vala Waterproofing.",
  },
  {
    slug: "pidilite-coating-solutions",
    title: "Pidilite Coating Solutions",
    shortTitle: "Pidilite Coating Solutions",
    group: "Coatings & Industrial",
    summary: "Coating and surface protection using suitable Pidilite products for residential and commercial applications.",
    overview: [
      "Coating and surface protection solutions using suitable Pidilite products for residential and commercial applications, depending on project requirements.",
    ],
    problems: [],
    solution: "We assess the project requirements first, then select and apply the Pidilite products that suit the surface and application.",
    methods: [],
    materials: ["Pidilite products, selected to suit the project requirements"],
    applications: ["Residential applications", "Commercial applications"],
    hero: media.coatedTerraceSlab,
    gallery: [],
    seoTitle: "Pidilite Coating Solutions in Mumbai",
    seoDescription:
      "Coating and surface protection using suitable Pidilite products for residential and commercial applications, depending on project requirements. Vala Waterproofing.",
  },
  {
    slug: "thermal-coating",
    title: "Thermal Coating",
    shortTitle: "Thermal Coating",
    group: "Coatings & Industrial",
    summary: "Thermal coatings for suitable roof and building surfaces to help reduce heat absorption.",
    overview: [
      "Specialized thermal coating solutions for suitable roof and building surfaces, designed to help reduce heat absorption and improve indoor thermal comfort.",
    ],
    problems: ["Heat absorption by roof and building surfaces", "Poor indoor thermal comfort"],
    solution: "We inspect the roof or building surface first to confirm it is suitable, then recommend and apply the right thermal coating.",
    methods: [],
    materials: [],
    applications: ["Roof surfaces", "Building surfaces"],
    hero: media.thermalTorchRoll,
    gallery: [media.whiteRoofCoatingSolar],
    seoTitle: "Thermal Coating in Mumbai",
    seoDescription:
      "Thermal coatings for suitable roof and building surfaces to help reduce heat absorption and improve indoor thermal comfort. Vala Waterproofing, Mumbai.",
  },
  {
    slug: "damp-proofing",
    title: "Damp Proofing",
    shortTitle: "Damp Proofing",
    group: "Coatings & Industrial",
    summary: "Damp-proofing treatments for walls and building surfaces to help prevent moisture penetration.",
    overview: [
      "Damp-proofing treatments for walls and building surfaces to help prevent moisture penetration, damp patches, peeling paint and related surface deterioration.",
    ],
    problems: ["Moisture penetration", "Damp patches", "Peeling paint", "Related surface deterioration"],
    solution: "We find where the moisture is coming from first, then recommend and apply a suitable damp-proofing treatment.",
    methods: [],
    materials: [],
    applications: ["Walls", "Building surfaces"],
    hero: media.terraceDampProof,
    gallery: [media.terraceCoatingCrew],
    seoTitle: "Damp Proofing in Mumbai",
    seoDescription:
      "Damp-proofing treatments for walls and building surfaces to help prevent moisture penetration, damp patches, peeling paint and surface deterioration. Vala Waterproofing.",
  },
  {
    slug: "gi-ppgi-metal-roofing-sheets",
    title: "GI / PPGI Metal Roofing Installation",
    shortTitle: "GI / PPGI Metal Roofing Installation",
    group: "Roofing",
    summary: "Professional GI and PPGI metal roofing installation services for residential, commercial and industrial structures. Our work includes metal sheet fitting, alignment, fastening and finishing to provide a properly installed roofing system.",
    overview: [
      "Professional GI and PPGI metal roofing installation services for residential, commercial and industrial structures. Our work includes metal sheet fitting, alignment, fastening and finishing to provide a properly installed roofing system.",
    ],
    problems: [
      "Old or damaged roofing that can no longer be repaired",
      "Corroded sheets and frequent leakage",
      "New sheds and covered areas needing roofing",
    ],
    solution:
      "We measure and lay out the roof, install the supporting framework, fix profile sheets with fasteners, and seal joints, overlaps and screw points with the correct slope for drainage.",
    methods: [
      "GI metal sheet installation",
      "PPGI metal sheet installation",
      "Metal roofing sheet fitting and alignment",
      "Sheet fastening, joint alignment and finishing",
    ],
    materials: ["GI (galvanised iron) profile sheets", "PPGI (pre-painted galvanised iron) profile sheets", "Fasteners & sealants"],
    applications: ["Factories", "Warehouses", "Sheds", "Parking areas", "Commercial buildings"],
    hero: media.metalOverview,
    gallery: [media.ppgiShed, media.metalSiteView],
    // Order matters: installation process first, completed work second (Vala, 2026-12-06).
    videos: [
      {
        src: "/videos/metal-roofing-installation-process.mp4",
        poster: media.metalInstallFrame,
        title: "Metal Roofing – Installation Process",
        description: "Metal roofing sheets being fitted and aligned on the roof frame at a Vala project site.",
      },
      {
        src: "/videos/metal-roofing-completed.mp4",
        poster: media.metalCompletedFrame,
        title: "Completed Metal Roofing Work",
        description: "The completed metal roof after installation.",
      },
    ],
    seoTitle: "GI / PPGI Metal Roofing Installation in Mumbai",
    seoDescription: 
      "GI and PPGI metal roofing installation for residential, commercial and industrial structures: sheet fitting, alignment, fastening and finishing. Vala, Mumbai.",
  },
  {
    slug: "clay-mangalore-roof-tiles",
    title: "Clay & Mangalore Roof Tiles",
    shortTitle: "Clay & Mangalore Roof Tiles",
    group: "Roofing",
    summary: "Clay and Mangalore roof tile installation for residential and traditional roofing structures, including proper tile placement, alignment and finishing.",
    overview: [
      "Clay and Mangalore roof tile installation for residential and traditional roofing structures, including proper tile placement, alignment and finishing.",
    ],
    problems: [
      "Broken, slipped or leaking roof tiles",
      "Old tiled roofs needing replacement",
      "New sloped roofs needing a traditional finish",
    ],
    solution:
      "We plan the slope and layout, install the support framework, lay a membrane underlay where specified, then fix tiles in pattern with ridge capping and drainage alignment.",
    methods: [
      "Clay roof tile installation",
      "Mangalore roof tile fitting",
      "Tile alignment and placement",
      "Roof tile finishing",
    ],
    materials: ["Clay roof tiles", "Mangalore tiles", "Wooden / metal framework", "Membrane roll underlay"],
    applications: ["Residences", "Villas & bungalows", "Heritage buildings"],
    hero: media.tileCrew,
    gallery: [media.membraneUnderlay, media.tileBuilding, media.tileDetail, media.tileCloseup, media.clayTileRidge],
    seoTitle: "Clay & Mangalore Roof Tile Installation in Mumbai",
    seoDescription: 
      "Clay and Mangalore roof tile installation for residential and traditional roofs, with proper tile placement, alignment and finishing. Vala Waterproofing, Mumbai.",
  },
  // ---- Civil, Construction & Renovation: exactly five services, as specified by Vala (2026-12-07).
  // Descriptions and "Work includes" lists are Vala's own wording; no methods, materials or claims added. ----
  {
    slug: "tiles-flooring-work",
    title: "Tiles & Flooring Work",
    shortTitle: "Tiles & Flooring Work",
    group: "Civil, Construction & Renovation",
    summary: "Professional tile installation and flooring solutions for residential and commercial spaces.",
    overview: [
      "Professional tile installation and flooring solutions for residential and commercial spaces, including rooms, halls, terraces and other floor areas.",
    ],
    problems: [],
    solution: "",
    methods: [],
    scope: ["Floor tile installation", "Room and hall tile fitting", "Terrace tile installation", "Tile alignment, grouting and finishing"],
    materials: [],
    applications: ["Rooms", "Halls", "Terraces", "Other floor areas"],
    hero: media.kalpataruPavers,
    gallery: [],
    seoTitle: "Tiles & Flooring Work in Mumbai",
    seoDescription:
      "Tile installation and flooring for residential and commercial spaces: rooms, halls, terraces and other floor areas, with alignment, grouting and finishing. Vala.",
  },
  {
    slug: "interior-exterior-painting",
    title: "Interior & Exterior Painting",
    shortTitle: "Interior & Exterior Painting",
    group: "Civil, Construction & Renovation",
    summary: "Interior and exterior painting for residential homes and commercial buildings.",
    overview: [
      "Interior and exterior painting services for residential homes and commercial buildings, providing professional surface finishing and improved appearance.",
    ],
    problems: [],
    solution: "",
    methods: [],
    scope: ["Interior wall painting", "Exterior building painting", "Wall surface preparation", "Painting and finishing work"],
    materials: [],
    applications: ["Residential homes", "Commercial buildings"],
    hero: media.facadePaintingCrew,
    gallery: [media.ladderPainting],
    seoTitle: "Interior & Exterior Painting in Mumbai",
    seoDescription:
      "Interior and exterior painting for residential homes and commercial buildings: surface preparation, painting and professional finishing. Vala Waterproofing, Mumbai.",
  },
  {
    slug: "building-home-repairs",
    title: "Building & Home Repairs",
    shortTitle: "Building & Home Repairs",
    group: "Civil, Construction & Renovation",
    summary: "General repair and maintenance work for residential and commercial buildings.",
    overview: [
      "General repair and maintenance work for residential and commercial buildings, addressing damaged surfaces, structural components and everyday building maintenance requirements.",
    ],
    problems: [],
    solution: "",
    methods: [],
    scope: ["General home repairs", "Building repair work", "Wall and surface repairs", "General civil maintenance"],
    materials: [],
    applications: ["Residential buildings", "Commercial buildings"],
    hero: media.ceilingSurfaceRepair,
    gallery: [],
    seoTitle: "Building & Home Repairs in Mumbai",
    seoDescription:
      "General repair and maintenance for residential and commercial buildings: home repairs, building repairs, wall and surface repairs and civil maintenance. Vala.",
  },
  {
    slug: "civil-construction-renovation",
    title: "Civil Construction & Renovation",
    shortTitle: "Civil Construction & Renovation",
    group: "Civil, Construction & Renovation",
    summary: "General civil construction and renovation for residential and commercial properties.",
    overview: [
      "General civil construction and renovation services for residential and commercial properties, including improvement, alteration and finishing work according to project requirements.",
    ],
    problems: [],
    solution: "",
    methods: [],
    scope: ["General civil work", "Residential renovation", "Commercial renovation", "Construction and finishing work"],
    materials: [],
    applications: ["Residential properties", "Commercial properties"],
    hero: media.facadeRenovation,
    gallery: [media.concreteCrew],
    seoTitle: "Civil Construction & Renovation in Mumbai",
    seoDescription:
      "General civil construction and renovation for residential and commercial properties: improvement, alteration and finishing work to project requirements. Vala.",
  },
  {
    slug: "terrace-floor-renovation",
    title: "Terrace & Floor Renovation",
    shortTitle: "Terrace & Floor Renovation",
    group: "Civil, Construction & Renovation",
    summary: "Terrace and floor renovation to restore and improve existing spaces.",
    overview: [
      "Terrace and floor renovation services involving surface repairs, tile replacement, flooring improvements and finishing work to restore and improve existing spaces.",
    ],
    problems: [],
    solution: "",
    methods: [],
    scope: ["Terrace floor renovation", "Floor repairs and replacement", "Tile replacement", "Surface preparation and finishing"],
    materials: [],
    applications: ["Terraces", "Floors"],
    hero: media.concreteWorkers,
    gallery: [],
    seoTitle: "Terrace & Floor Renovation in Mumbai",
    seoDescription:
      "Terrace and floor renovation: surface repairs, tile replacement, flooring improvements and finishing to restore existing spaces. Vala Waterproofing, Mumbai.",
  },
];

export { retiredServiceSlugs } from "./retired-services";

// ---------------------------------------------------------------------------
// Products & brands Vala uses (Coatings & Industrial). Products, not services.
// Names only, exactly as supplied by Vala (2026-12-07): no logos are available in the
// project, and no specifications or claims are made about the products.
// ---------------------------------------------------------------------------

export interface ProductBrand {
  brand: string;
  /** Product line, when Vala named one. */
  product?: string;
}

export const productBrands: ProductBrand[] = [
  { brand: "Sika" },
  { brand: "Asian Paints", product: "Damp Proof" },
  { brand: "Dr. Fixit", product: "Raincoat" },
  { brand: "Sunanda" },
];

/** The service group the products section belongs to. */
export const productBrandsGroup = "Coatings & Industrial";

// ---------------------------------------------------------------------------
// Project categories, industries, projects
// ---------------------------------------------------------------------------

export const projectCategories = [
  { slug: "waterproofing", name: "Waterproofing" },
  { slug: "civil-construction", name: "Civil Construction" },
  { slug: "structural-repairs", name: "Structural Repairs" },
  { slug: "painting-finishing", name: "Painting & Finishing" },
  { slug: "building-maintenance", name: "Building Maintenance" },
  { slug: "roofing", name: "Roofing" },
];

const cat = (slug: string) => {
  const c = projectCategories.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown project category: ${slug}`);
  return c;
};

/**
 * Companies named by Vala as clients (provided by Vala, 2026-12-05; Wankhede Construction removed
 * on Vala's correction: the experience is Wankhede Stadium, shown as a project, not a client).
 * No logos supplied, so names are typeset. Descriptions/websites left empty until provided.
 */
export const clients: ClientRef[] = [
  { slug: "kalpataru", name: "Kalpataru" },
  { slug: "painterior", name: "Painterior" },
];
const client = (slug: string) => clients.find((c) => c.slug === slug)!;

export const industries: Industry[] = [
  {
    slug: "residential",
    name: "Residential",
    summary: "Homes, housing societies, villas and bungalows.",
    description:
      "From top-floor terrace leaks to bathroom seepage and basement dampness, we help homeowners and housing societies keep their buildings dry, comfortable and protected. We also install clay and Mangalore tile roofs for villas, bungalows and heritage homes.",
    applications: ["Terraces & roofs", "Bathrooms & toilets", "Basements & lift pits", "Tiled sloped roofs"],
    image: media.tileBuilding,
    serviceSlugs: ["terrace-waterproofing", "brickbat-coba-waterproofing", "mangalore-tile-roof-waterproofing", "basement-waterproofing", "clay-mangalore-roof-tiles"],
  },
  {
    slug: "commercial",
    name: "Commercial",
    summary: "Commercial buildings, parking areas and public facilities.",
    description:
      "Commercial buildings need waterproofing that performs without disrupting operations. We waterproof roofs, terraces, basements and parking areas, and apply heat reflective coatings that improve comfort and reduce cooling loads.",
    applications: ["Roofs & terraces", "Basements & parking levels", "Heat reflective roof coatings", "Metal roofing for covered areas"],
    image: media.appRoofMumbai,
    serviceSlugs: ["terrace-waterproofing", "metal-cement-sheet-roof-waterproofing", "basement-waterproofing", "thermal-coating", "gi-ppgi-metal-roofing-sheets"],
  },
  {
    slug: "industrial",
    name: "Industrial",
    summary: "Factory sheds, warehouses and godowns.",
    description:
      "Industrial roofs face heavy rain, intense sun and corrosion. We seal joints and fasteners, treat rust, apply waterproofing and heat reflective coatings, and install GI / PPGI profile sheet roofing for factories, warehouses and sheds.",
    applications: ["Factory & warehouse sheds", "Metal & GI sheet roofs", "Cement sheet roofs", "New profile sheet roofing"],
    image: media.ppgiShed,
    serviceSlugs: ["industrial-shed-waterproofing", "metal-cement-sheet-roof-waterproofing", "gi-ppgi-metal-roofing-sheets", "thermal-coating"],
  },
];

/** Published projects built from Vala's own site photographs. */
export const projects: Project[] = [
  {
    slug: "app-membrane-waterproofing-sloped-roofs",
    title: "APP Membrane Waterproofing on Sloped & Sheet Roofs",
    summary: "Bitumen / APP membrane waterproofing on sloped and cement sheet roofs, finished with a protective silver coating.",
    description: [
      "Sloped concrete and cement sheet roofs were waterproofed with torch-applied bitumen / APP membrane. Overlaps were sealed to form a continuous waterproof layer over the roof surface.",
      "After membrane application, a silver protective coating was applied over the exposed membrane.",
    ],
    categories: [cat("waterproofing")],
    industry: null,
    scope: [
      "Surface cleaning & preparation",
      "Torch-applied APP membrane over sloped and cement sheet roofs",
      "Overlap & joint sealing",
      "Silver protective coating over membrane",
    ],
    challenges: null,
    solution: "Bitumen / APP membrane waterproofing with a silver protective top coat.",
    results: null,
    cover: media.appRoofMumbai,
    images: [
      { ...media.appRoofMumbai, caption: "Bitumen / APP membrane waterproofing" },
      { ...media.appSlopedRoof, caption: "Completed membrane on sloped roof" },
      { ...media.cementSheetMembrane, caption: "Cement roof sheets coated with bitumen / APP membrane" },
      { ...media.silverCoating, caption: "Silver coating after APP membrane waterproofing" },
    ],
    featured: true,
    serviceSlugs: ["metal-cement-sheet-roof-waterproofing"],
  },
  {
    slug: "clay-tile-roofing-with-membrane-underlay",
    title: "Clay Tile Roofing with Membrane Underlay",
    summary: "Sloped roof built up with a membrane roll underlay, then finished with clay / Mangalore tiles.",
    description: [
      "Before the roof tiles were fitted, a membrane roll underlay was installed over the roof framework to provide an additional waterproof layer.",
      "Clay / Mangalore tiles were then laid in pattern and fixed, with ridge capping and drainage alignment completed for a weather-tight finish.",
    ],
    categories: [cat("roofing")],
    industry: null,
    scope: [
      "Framework preparation",
      "Membrane roll underlay before tile fitting",
      "Clay / Mangalore tile installation",
      "Ridge capping & drainage alignment",
    ],
    challenges: null,
    solution: "Membrane underlay beneath traditional clay tiles to combine waterproofing with a tiled finish.",
    results: null,
    cover: media.tileCrew,
    images: [
      { ...media.membraneUnderlay, caption: "Membrane roll coating before roof tile fitting" },
      { ...media.tileCrew, caption: "Clay tile installation in progress" },
      { ...media.tileDetail, caption: "Tiles laid in pattern" },
      { ...media.tileCloseup, caption: "Finished clay tile surface" },
      { ...media.tileBuilding, caption: "Completed Mangalore tile roof" },
    ],
    featured: true,
    serviceSlugs: ["clay-mangalore-roof-tiles"],
  },
  {
    slug: "gi-ppgi-metal-roof-sheeting",
    title: "GI / PPGI Metal Roof Sheeting",
    summary: "Installation of GI / PPGI profile sheet roofing over a supporting framework.",
    description: [
      "GI / PPGI metal profile sheets were fixed over a structural framework with fasteners, with joints, overlaps and screw points sealed and the roof laid to slope for drainage.",
    ],
    categories: [cat("roofing")],
    industry: null,
    scope: ["Roof measurement & layout", "Profile sheet fixing with fasteners", "Sealing of joints, overlaps & screw points"],
    challenges: null,
    solution: "GI / PPGI profile sheet roofing with sealed fixings.",
    results: null,
    cover: media.metalSiteView,
    images: [
      { ...media.metalSiteView, caption: "GI / PPGI metal roofing sheet site" },
      { ...media.ppgiShed, caption: "PPGI profile sheet roof" },
    ],
    featured: true,
    serviceSlugs: ["gi-ppgi-metal-roofing-sheets", "industrial-shed-waterproofing"],
  },
  {
    slug: "basement-waterproofing-works",
    title: "Basement Waterproofing Works",
    summary: "Waterproofing of below-ground walls against soil moisture and groundwater.",
    description: [
      "Basement waterproofing to protect below-ground areas from dampness and groundwater, including crack sealing and application of a waterproofing system.",
    ],
    categories: [cat("waterproofing")],
    industry: null,
    scope: ["Moisture source identification", "Crack sealing", "Waterproofing membrane / coating application"],
    challenges: null,
    solution: null,
    results: null,
    cover: media.basementSite,
    images: [{ ...media.basementSite, caption: "Basement waterproofing in progress" }],
    featured: false,
    serviceSlugs: ["basement-waterproofing"],
  },
];

/**
 * Featured portfolio / experience entries provided by Vala (2026-12-05). Only the supplied scope is stated:
 * no dates, locations, specifications, budgets or results. Photographs are licensed
 * illustrative imagery (labelled on the site) until real project photos are uploaded.
 * Wording deliberately says "associated with" — no corporate partnership is implied.
 */
export const portfolioProjects: Project[] = [
  {
    slug: "wankhede-stadium",
    title: "Waterproofing Works at Wankhede Stadium",
    summary: "Bitumen roll waterproofing carried out by Vala Waterproofing at Wankhede Stadium, Mumbai.",
    description: [
      "Vala Waterproofing carried out bitumen roll waterproofing at Wankhede Stadium, Mumbai, one of the city's landmark venues and a key part of our project experience.",
    ],
    // Details confirmed by Vala (2026-12-06). No measurements, warranties or specifications have been provided.
    categories: [cat("waterproofing")],
    industry: null,
    client: null,
    location: "Mumbai",
    workExecuted: "Bitumen Roll Waterproofing",
    purpose: "To provide a durable waterproof barrier and protect the structure against water seepage and leakage.",
    scope: [
      "Surface preparation",
      "Application of bituminous waterproofing membrane rolls",
      "Proper joint overlapping",
      "Sealing and finishing",
    ],
    challenges: null,
    solution: null,
    results: null,
    video: { src: "/videos/wankhede-bitumen-roll-waterproofing.mp4", poster: media.wankhedeBitumenFrame },
    cover: media.wankhedeDay,
    images: [
      { ...media.wankhedeDay, caption: "Wankhede Stadium, Mumbai" },
      { ...media.wankhedeBitumenFrame, caption: "Bitumen roll waterproofing in progress (frame from Vala's project video)" },
      { ...media.wankhedeCanopy, caption: "Wankhede Stadium canopy roof and stands" },
    ],
    featured: true,
    serviceSlugs: ["terrace-waterproofing"],
    seoTitle: "Bitumen Roll Waterproofing at Wankhede Stadium, Mumbai",
    seoDescription:
      "Vala Waterproofing carried out bitumen roll waterproofing at Wankhede Stadium, Mumbai. See the scope of work and a video of the work in progress.",
  },
  {
    slug: "kalpataru-civil-waterproofing",
    title: "Civil Works & Waterproofing Solutions",
    summary:
      "Terrace waterproofing with Brickbat Coba, and external flooring & paver block work, carried out by Vala Waterproofing at a project associated with Kalpataru.",
    description: [
      "Vala Waterproofing has undertaken civil work and waterproofing-related assignments associated with Kalpataru, supporting building maintenance, structural protection and construction requirements.",
      "Work executed at the project includes terrace waterproofing with Brickbat Coba, and external flooring and paver block work.",
    ],
    categories: [cat("civil-construction"), cat("waterproofing"), cat("building-maintenance")],
    industry: null,
    client: client("kalpataru"),
    scope: ["Terrace waterproofing", "Brickbat Coba work", "External flooring & paver block work"],
    // Work details confirmed by Vala (2026-12-06). No specifications or material brands are stated.
    workItems: [
      {
        title: "Terrace Waterproofing",
        category: "Terrace Waterproofing",
        workExecuted: "Brickbat Coba Work and Terrace Waterproofing",
        description:
          "Terrace surface preparation, Brickbat Coba application and waterproofing treatment to help prevent water seepage and leakage.",
        video: {
          src: "/videos/kalpataru-terrace-waterproofing.mp4",
          poster: media.kalpataruTerraceFrame,
          title: "Terrace Waterproofing – Project in Action",
        },
      },
      {
        title: "Brickbat Coba Work",
        category: "Terrace Waterproofing",
        workExecuted: "Brickbat Coba",
        description:
          "Brickbat Coba involves laying brickbat pieces with appropriate waterproofing treatment and forming the slope needed to drain water from the terrace.",
        highlight: true,
        video: {
          src: "/videos/kalpataru-brickbat-coba-waterproofing.mp4",
          poster: media.kalpataruBrickbatFrame,
          title: "Brickbat Coba Waterproofing – Project in Action",
        },
      },
      {
        title: "External Flooring & Paver Block Work",
        category: "Civil & External Development",
        workExecuted: "External Flooring & Paver Block Work",
        description:
          "Outdoor flooring and walkway development, including surface preparation, leveling, laying and alignment of paving blocks/tiles, and finishing.",
        image: media.kalpataruPavers,
      },
    ],
    challenges: null,
    solution: null,
    results: null,
    // Videos sit under their own work items (Terrace, Brickbat Coba) rather than a single project video.
    video: null,
    cover: media.bambooScaffoldHighrise,
    images: [
      { ...media.kalpataruPavers, caption: "External flooring & paver block work in progress" },
      { ...media.kalpataruTerraceFrame, caption: "Terrace waterproofing in progress (frame from Vala's project video)" },
      { ...media.kalpataruBrickbatFrame, caption: "Brickbat Coba work in progress (frame from Vala's project video)" },
    ],
    featured: true,
    serviceSlugs: ["terrace-waterproofing", "brickbat-coba-waterproofing"],
    seoTitle: "Terrace Waterproofing, Brickbat Coba & Paver Work | Kalpataru",
    seoDescription:
      "Terrace waterproofing with Brickbat Coba and external paver block flooring by Vala Waterproofing at a project associated with Kalpataru. Watch the work in progress.",
  },
  {
    slug: "painterior",
    title: "Painting & Civil Finishing Works",
    summary: "Painting and civil finishing-related work associated with Painterior.",
    description: ["Vala Waterproofing's project portfolio includes painting and civil finishing-related work associated with Painterior."],
    categories: [cat("painting-finishing"), cat("civil-construction")],
    industry: null,
    client: client("painterior"),
    scope: ["Painting work", "Civil works", "Related construction and finishing work"],
    challenges: null,
    solution: null,
    results: null,
    cover: media.facadePaintingCrew,
    images: [
      { ...media.facadePaintingCrew, caption: "Illustrative: exterior repainting" },
      { ...media.scaffoldPainting, caption: "Illustrative: facade finishing from scaffolding" },
      { ...media.ladderPainting, caption: "Illustrative: facade painting" },
    ],
    featured: true,
    serviceSlugs: [],
    seoTitle: "Painting & Civil Finishing Works | Painterior",
    seoDescription:
      "Painting, civil and finishing-related works in Vala Waterproofing's portfolio, associated with Painterior. Request a consultation for your building.",
  },
];

/**
 * Experience mentioned on the previous website, seeded as UNPUBLISHED drafts.
 * Add scope, photographs and confirm client permission before publishing.
 */
export const draftProjects: Omit<Project, "cover" | "images">[] = [
  {
    slug: "goregaon-projects",
    title: "Goregaon Projects",
    summary: "DRAFT — Projects in Goregaon, Mumbai. Add scope and photographs before publishing.",
    description: ["DRAFT — Add verified project description."],
    categories: [cat("waterproofing")],
    location: "Goregaon, Mumbai",
    scope: [],
    featured: false,
    serviceSlugs: [],
  },
  {
    slug: "warehouse-godown-roofing",
    title: "Warehouse (Godown) Projects",
    summary: "DRAFT — Amazon godown projects. Confirm permission to name the client before publishing.",
    description: ["DRAFT — Add verified project description."],
    categories: [cat("roofing")],
    scope: [],
    featured: false,
    serviceSlugs: ["industrial-shed-waterproofing"],
  },
];

/** No verified testimonials exist yet. Add genuine feedback via Admin → Testimonials. */
export const testimonials: Testimonial[] = [];
