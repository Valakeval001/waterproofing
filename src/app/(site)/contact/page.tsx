import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { ButtonAnchor } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { PageHero } from "@/components/sections/Blocks";
import { getServiceOptions, getSiteSettings } from "@/lib/content/repository";
import { pageMetadata } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return pageMetadata({
    title: "Contact Us | Request a Site Inspection",
    description:
      "Contact Vala Waterproofing, Cotton Green, Mumbai. Call, WhatsApp or send an enquiry for waterproofing, roof leakage repair and roofing work.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const [settings, services] = await Promise.all([getSiteSettings(), getServiceOptions()]);
  const { contact } = settings;
  const address = `${contact.street}, ${contact.locality}, ${contact.city} – ${contact.postalCode}`;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery)}&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contact.mapQuery)}`;

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's discuss your requirement."
        intro="Tell us about the leak, the structure or the roofing work you need. We'll get back to you and arrange a site inspection where required."
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />

      <Section className="!pt-0">
        <div className="relative z-10 -mt-10 grid gap-8 lg:-mt-14 lg:grid-cols-12">
          {/* Enquiry form */}
          <div id="enquiry" className="scroll-mt-28 rounded-sm border border-concrete-200 bg-white p-6 shadow-lift sm:p-10 lg:col-span-7">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Send an enquiry</h2>
            <p className="mb-8 mt-2 text-[15px]">Fields marked * are required. We typically respond by phone.</p>
            <EnquiryForm services={services} />
          </div>

          {/* Contact details */}
          <aside className="space-y-6 lg:col-span-5" aria-label="Contact details">
            <div className="rounded-sm bg-navy-950 p-8 text-white/75">
              <h2 className="font-display text-xl font-bold text-white">Speak to our team</h2>
              <ul className="mt-6 space-y-5">
                <li className="flex gap-4">
                  <Phone className="mt-1 size-5 shrink-0 text-amber-500" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/65">Phone</p>
                    {contact.phones.map((p) => (
                      <a key={p} href={telHref(p)} className="block py-1 font-display text-lg font-bold text-white hover:text-amber-500">
                        {p}
                      </a>
                    ))}
                  </div>
                </li>
                <li className="flex gap-4">
                  <Mail className="mt-1 size-5 shrink-0 text-amber-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/65">Email</p>
                    <a href={`mailto:${contact.email}`} className="block break-all py-1 font-semibold text-white hover:text-amber-500">
                      {contact.email}
                    </a>
                  </div>
                </li>
                <li className="flex gap-4">
                  <MapPin className="mt-1 size-5 shrink-0 text-amber-500" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/65">Office</p>
                    <address className="not-italic text-white">{address}</address>
                    <a href={directions} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block py-1 text-sm font-semibold text-amber-500 hover:underline">
                      Get directions →
                    </a>
                  </div>
                </li>
                {contact.hours && (
                  <li className="flex gap-4">
                    <Clock className="mt-1 size-5 shrink-0 text-amber-500" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/65">Hours</p>
                      <p className="text-white">{contact.hours}</p>
                    </div>
                  </li>
                )}
              </ul>
              <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <ButtonAnchor href={telHref(contact.phones[0])} size="lg">
                  <Phone className="size-4" /> Call Now
                </ButtonAnchor>
                <ButtonAnchor
                  href={whatsappHref(contact.whatsapp, "Hello Vala Waterproofing, I would like to enquire about your services.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="lg"
                  className="bg-[#25D366] text-navy-950 hover:bg-[#1ebc59]"
                >
                  <WhatsAppIcon className="size-4" /> WhatsApp
                </ButtonAnchor>
              </div>
            </div>

            <div className="overflow-hidden rounded-sm border border-concrete-200">
              <iframe
                title={`Map showing ${address}`}
                src={mapSrc}
                className="block aspect-[4/3] w-full border-0 grayscale-[30%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
