import type { Metadata } from "next";
import { getSeoOverride, getSiteSettings } from "@/lib/content/repository";
import type { Project, Service, SiteSettings } from "@/lib/content/types";
import { absoluteUrl, telHref } from "@/lib/utils";

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
}

/** Builds page metadata, applying any admin SEO override saved for the path. */
export async function pageMetadata({ title, description, path, image, noIndex }: PageMetaInput): Promise<Metadata> {
  const override = await getSeoOverride(path);
  const t = override?.title ?? title;
  const d = override?.description ?? description;
  const ogImage = override?.ogImageUrl ?? image;
  return {
    title: t,
    description: d,
    alternates: { canonical: path },
    openGraph: {
      title: t,
      description: d,
      url: path,
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: { card: "summary_large_image", title: t, description: d },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

// ---------------------------------------------------------------------------
// JSON-LD
// ---------------------------------------------------------------------------

const ORG_ID = () => absoluteUrl("/#organization");

export function organizationJsonLd(s: SiteSettings) {
  const sameAs = Object.values(s.social).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "HomeAndConstructionBusiness"],
    "@id": ORG_ID(),
    name: s.company.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/vala-mark.png"),
    image: absoluteUrl("/images/site/app-membrane-roof-mumbai.jpg"),
    description: s.company.description,
    email: s.contact.email,
    telephone: telHref(s.contact.phones[0]).replace("tel:", ""),
    address: {
      "@type": "PostalAddress",
      streetAddress: s.contact.street,
      addressLocality: [s.contact.locality, s.contact.city].filter(Boolean).join(", "),
      addressRegion: s.contact.region,
      postalCode: s.contact.postalCode,
      addressCountry: s.contact.country,
    },
    areaServed: { "@type": "City", name: s.contact.city },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function serviceJsonLd(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    serviceType: service.title,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: { "@id": ORG_ID() },
    areaServed: { "@type": "City", name: "Mumbai" },
  };
}

export function projectJsonLd(project: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    url: absoluteUrl(`/projects/${project.slug}`),
    // Only genuine project photographs are declared as the work's images.
    ...(project.images.some((i) => !i.representative) ? { image: project.images.filter((i) => !i.representative).map((i) => absoluteUrl(i.src)) } : {}),
    creator: { "@id": ORG_ID() },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export { getSiteSettings };
