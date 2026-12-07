import Link from "next/link";
import { AdminForm, SubmitButton } from "@/components/admin/AdminForm";
import { FormSection, TextArea, TextField } from "@/components/admin/Fields";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { requireRole } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/content/repository";
import type { ValuePoint } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { saveSettings } from "./actions";

export const metadata = { title: "Website content" };

const TABS = [
  { key: "company", label: "Company" },
  { key: "contact", label: "Contact details" },
  { key: "social", label: "Social links" },
  { key: "home", label: "Homepage" },
  { key: "about", label: "About page" },
  { key: "whyChoose", label: "Why choose us" },
  { key: "process", label: "Work process" },
] as const;

const pairs = (items: ValuePoint[]) => items.map((i) => `${i.title} | ${i.body}`).join("\n");
const PAIRS_HINT = "One per line, as: Title | Description";

function Save({ k }: { k: string }) {
  return (
    <>
      <input type="hidden" name="key" value={k} />
      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </>
  );
}

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireRole("ADMIN");
  const { tab = "company" } = await searchParams;
  const s = await getSiteSettings();

  return (
    <>
      <AdminPageHeader title="Website content" description="Edit company information and page copy. Changes go live immediately." />
      <nav aria-label="Content sections" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/content?tab=${t.key}`}
            aria-current={tab === t.key ? "page" : undefined}
            className={cn("rounded-sm border px-3.5 py-2 text-sm font-semibold", tab === t.key ? "border-navy-900 bg-navy-900 text-white" : "border-concrete-300 bg-white hover:border-navy-900")}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "company" && (
        <AdminForm action={saveSettings}>
          <FormSection title="Company">
            <div className="grid gap-5 md:grid-cols-2">
              <TextField label="Company name" name="name" required defaultValue={s.company.name} />
              <TextField label="Short name" name="shortName" required defaultValue={s.company.shortName} />
            </div>
            <TextField label="Tagline" name="tagline" required defaultValue={s.company.tagline} />
            <TextArea label="Short description" name="description" required rows={3} maxLength={300} defaultValue={s.company.description} hint="Used in the footer, search results and structured data." />
            <Save k="company" />
          </FormSection>
        </AdminForm>
      )}

      {tab === "contact" && (
        <AdminForm action={saveSettings}>
          <FormSection title="Contact details" description="Shown in the header, footer, contact page and structured data.">
            <div className="grid gap-5 md:grid-cols-2">
              <TextArea label="Phone numbers" name="phones" required rows={3} defaultValue={s.contact.phones.join("\n")} hint="One per line. The first is the primary number." />
              <div className="grid gap-5">
                <TextField label="Email" name="email" type="email" required defaultValue={s.contact.email} />
                <TextField label="WhatsApp number" name="whatsapp" required defaultValue={s.contact.whatsapp} hint="With country code, digits only, e.g. 919737075606" />
              </div>
              <TextField label="Street" name="street" required defaultValue={s.contact.street} />
              <TextField label="Area / locality" name="locality" defaultValue={s.contact.locality} />
              <TextField label="City" name="city" required defaultValue={s.contact.city} />
              <TextField label="State / region" name="region" defaultValue={s.contact.region} />
              <TextField label="PIN code" name="postalCode" defaultValue={s.contact.postalCode} />
              <TextField label="Country code" name="country" required maxLength={2} defaultValue={s.contact.country} hint="ISO code, e.g. IN" />
              <TextField label="Google Maps search" name="mapQuery" required defaultValue={s.contact.mapQuery} hint="Address text used for the embedded map." />
              <TextField label="Office hours" name="hours" defaultValue={s.contact.hours} placeholder="e.g. Mon–Sat, 9:30 am – 7:00 pm" />
            </div>
            <Save k="contact" />
          </FormSection>
        </AdminForm>
      )}

      {tab === "social" && (
        <AdminForm action={saveSettings}>
          <FormSection title="Social links" description="Leave empty to hide an icon.">
            <div className="grid gap-5 md:grid-cols-2">
              <TextField label="LinkedIn" name="linkedin" type="url" defaultValue={s.social.linkedin} />
              <TextField label="Facebook" name="facebook" type="url" defaultValue={s.social.facebook} />
              <TextField label="Instagram" name="instagram" type="url" defaultValue={s.social.instagram} />
              <TextField label="YouTube" name="youtube" type="url" defaultValue={s.social.youtube} />
            </div>
            <Save k="social" />
          </FormSection>
        </AdminForm>
      )}

      {tab === "home" && (
        <AdminForm action={saveSettings}>
          <FormSection title="Homepage">
            <TextField label="Hero eyebrow" name="heroEyebrow" defaultValue={s.home.heroEyebrow} />
            <TextField label="Hero headline" name="heroTitle" required maxLength={90} defaultValue={s.home.heroTitle} />
            <TextArea label="Hero description" name="heroSubtitle" required rows={3} maxLength={300} defaultValue={s.home.heroSubtitle} />
            <TextField label="Introduction heading" name="introTitle" required maxLength={140} defaultValue={s.home.introTitle} />
            <TextArea label="Introduction text" name="introBody" required rows={6} defaultValue={s.home.introBody.join("\n\n")} hint="Separate paragraphs with a blank line." />
            <TextArea label="Our approach (steps)" name="approach" rows={4} defaultValue={s.home.approach.join("\n")} hint="One per line." />
            <TextArea label="Selected experience" name="experience" rows={4} defaultValue={s.home.experience.join("\n")} hint="One per line. Verified statements only; leave empty to hide the strip." />
            <Save k="home" />
          </FormSection>
        </AdminForm>
      )}

      {tab === "about" && (
        <AdminForm action={saveSettings}>
          <FormSection title="About page">
            <TextArea label="Company introduction" name="intro" required rows={7} defaultValue={s.about.intro.join("\n\n")} hint="Separate paragraphs with a blank line." />
            <div className="grid gap-5 md:grid-cols-2">
              <TextArea label="Vision" name="vision" required rows={4} defaultValue={s.about.vision} />
              <TextArea label="Mission" name="mission" required rows={4} defaultValue={s.about.mission} />
            </div>
            <TextArea label="Values" name="values" rows={5} defaultValue={pairs(s.about.values)} hint={PAIRS_HINT} />
            <div className="grid gap-5 md:grid-cols-2">
              <TextArea label="Working methodology" name="methodology" rows={7} defaultValue={s.about.methodology.join("\n")} hint="One step per line." />
              <TextArea label="Technical capabilities" name="capabilities" rows={7} defaultValue={s.about.capabilities.join("\n")} hint="One per line." />
            </div>
            <TextArea label="Quality commitment" name="quality" required rows={4} defaultValue={s.about.quality} />
            <TextArea label="Safety commitment" name="safety" required rows={4} defaultValue={s.about.safety} />
            <Save k="about" />
          </FormSection>
        </AdminForm>
      )}

      {(tab === "whyChoose" || tab === "process") && (
        <AdminForm action={saveSettings}>
          <FormSection title={tab === "whyChoose" ? "Why choose us" : "Work process"} description={tab === "process" ? "Steps shown in order on the homepage, About and Why Choose Us pages." : undefined}>
            <TextArea label="Items" name="items" required rows={10} defaultValue={pairs(tab === "whyChoose" ? s.whyChoose : s.process)} hint={PAIRS_HINT} />
            <Save k={tab} />
          </FormSection>
        </AdminForm>
      )}
    </>
  );
}
