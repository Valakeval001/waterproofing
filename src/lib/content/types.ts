/** Domain types shared by the public site, the seed script and the DB repository. */

export interface Media {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Stock / third-party imagery — must be labelled, never presented as Vala's own work. */
  representative?: boolean;
  /** Licence / attribution record (admin only, not rendered). */
  credit?: string;
}

export interface Service {
  slug: string;
  title: string;
  shortTitle: string;
  group: string;
  summary: string;
  /** Paragraphs. */
  overview: string[];
  problems: string[];
  solution: string;
  methods: string[];
  /** "Work includes": scope of work covered by the service (optional). */
  scope?: string[];
  materials: string[];
  applications: string[];
  hero: Media;
  gallery: Media[];
  /** Footage of this service being carried out, in display order. */
  videos?: ProjectVideo[];
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface NamedRef {
  slug: string;
  name: string;
}

export interface ClientRef {
  slug: string;
  name: string;
  /** The company's actual logo only. Never invented; without one the name is typeset. */
  logo?: Media | null;
  website?: string | null;
}

export interface ProjectVideo {
  /** Site-relative path (/videos/...) or https URL of an MP4. */
  src: string;
  /** Poster should be a frame of the same footage; its dimensions set the player's shape. */
  poster?: Media | null;
  /** Section heading; defaults to "Project Work in Action". */
  title?: string | null;
  /** Short explanation of what the footage shows. */
  description?: string | null;
}

/** A distinct piece of work carried out on a project. */
export interface WorkItem {
  title: string;
  category?: string | null;
  workExecuted?: string | null;
  description: string;
  /** Shown as a highlighted sub-item of the previous item. */
  highlight?: boolean;
  image?: Media | null;
  /** Footage of this specific piece of work, shown under its description. */
  video?: ProjectVideo | null;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  description: string[];
  /** One or more; the first is treated as the primary category. */
  categories: NamedRef[];
  industry?: NamedRef | null;
  client?: ClientRef | null;
  location?: string | null;
  completedYear?: number | null;
  scope: string[];
  challenges?: string | null;
  solution?: string | null;
  results?: string | null;
  /** Headline of the work carried out, e.g. "Bitumen Roll Waterproofing". */
  workExecuted?: string | null;
  /** Why the work was done. */
  purpose?: string | null;
  /** Footage of the actual work (MP4). Poster should be a frame of the same footage. */
  video?: ProjectVideo | null;
  workItems?: WorkItem[];
  cover: Media;
  images: (Media & { caption?: string | null })[];
  featured: boolean;
  serviceSlugs: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface Industry {
  slug: string;
  name: string;
  summary: string;
  description: string;
  applications: string[];
  image: Media;
  serviceSlugs: string[];
}

export interface Testimonial {
  id: string;
  clientName: string;
  clientRole?: string | null;
  company?: string | null;
  quote: string;
}

export interface ValuePoint {
  title: string;
  body: string;
}

export interface SiteSettings {
  company: {
    name: string;
    shortName: string;
    tagline: string;
    description: string;
  };
  contact: {
    phones: string[];
    email: string;
    /** International format without "+" — used for wa.me links. */
    whatsapp: string;
    street: string;
    locality: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
    mapQuery: string;
    hours?: string | null;
  };
  social: {
    linkedin?: string | null;
    facebook?: string | null;
    instagram?: string | null;
    youtube?: string | null;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    introTitle: string;
    introBody: string[];
    approach: string[];
    /** Verified experience statements carried over from the existing site. */
    experience: string[];
  };
  about: {
    intro: string[];
    vision: string;
    mission: string;
    values: ValuePoint[];
    methodology: string[];
    capabilities: string[];
    quality: string;
    safety: string;
  };
  whyChoose: ValuePoint[];
  process: ValuePoint[];
}
