import { Section } from "@/components/ui/Section";
import { PageHero } from "@/components/sections/Blocks";
import { getSiteSettings } from "@/lib/content/repository";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export function generateMetadata() {
  return pageMetadata({
    title: "Privacy Policy",
    description: "How Vala Waterproofing collects, uses and protects information submitted through this website.",
    path: "/privacy-policy",
  });
}

/* NOTE: General template. Have it reviewed against your obligations (e.g. India's DPDP Act, 2023) before launch. */
export default async function PrivacyPolicyPage() {
  const { company, contact } = await getSiteSettings();
  return (
    <>
      <PageHero
        title="Privacy Policy"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ]}
      />
      <Section>
        <div className="mx-auto max-w-3xl space-y-8 text-[16px] leading-relaxed [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold">
          <div>
            <h2>Information we collect</h2>
            <p>
              When you submit an enquiry, we collect the details you provide: your name, phone number, email address, site location, the service you are interested
              in and your project requirement. We also record the date of submission and a one-way hashed form of your IP address, used only to prevent spam and abuse.
            </p>
          </div>
          <div>
            <h2>How we use it</h2>
            <p>
              We use your information only to respond to your enquiry, arrange site inspections, prepare quotations and carry out work you request. We do not sell
              your information or share it with third parties for marketing.
            </p>
          </div>
          <div>
            <h2>Service providers</h2>
            <p>
              We use trusted providers to operate this website, including hosting, a database, an email delivery service to send enquiry notifications and
              acknowledgements, and an image hosting service. Embedded Google Maps on our contact page is provided by Google and subject to Google&apos;s privacy policy.
            </p>
          </div>
          <div>
            <h2>Retention & your rights</h2>
            <p>
              We retain enquiry records for as long as needed to respond and for legitimate business record-keeping. You can ask us to access, correct or delete your
              information at any time by contacting us.
            </p>
          </div>
          <div>
            <h2>Contact</h2>
            <p>
              {company.name}, {contact.street}, {contact.locality}, {contact.city} {contact.postalCode}. Email:{" "}
              <a href={`mailto:${contact.email}`} className="font-semibold text-navy-900 underline underline-offset-2">
                {contact.email}
              </a>
              .
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
