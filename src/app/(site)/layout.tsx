import { ContactDock } from "@/components/layout/ContactDock";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/ui/JsonLd";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { getServiceOptions, getSiteSettings } from "@/lib/content/repository";
import { organizationJsonLd } from "@/lib/seo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSiteSettings(), getServiceOptions()]);
  const primaryPhone = settings.contact.phones[0];

  return (
    <>
      <Header services={services} phone={primaryPhone} whatsapp={settings.contact.whatsapp} />
      <main id="main">{children}</main>
      <Footer settings={settings} services={services} />
      {/* Spacer so the mobile contact bar never covers the footer. */}
      <div aria-hidden="true" className="h-16 bg-navy-950 sm:hidden" />
      <ContactDock phone={primaryPhone} whatsapp={settings.contact.whatsapp} />
      <JsonLd data={organizationJsonLd(settings)} />
      <RevealObserver />
    </>
  );
}
