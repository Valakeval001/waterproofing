import { AdminForm, ConfirmButton, SubmitButton } from "@/components/admin/AdminForm";
import { FormSection, SelectField, TextArea, TextField } from "@/components/admin/Fields";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { deleteSeo, saveSeo } from "./actions";

export const metadata = { title: "SEO" };

const PAGES = ["/", "/about", "/services", "/projects", "/industries", "/why-choose-us", "/contact"];

export default async function SeoPage() {
  await requireRole("ADMIN");
  const overrides = await requireDb().seoSetting.findMany({ orderBy: { path: "asc" } });

  return (
    <>
      <AdminPageHeader
        title="SEO"
        description="Override the title and meta description of core pages. Services and projects have their own SEO fields in their editors."
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <AdminForm action={saveSeo} resetOnSuccess>
          <FormSection title="Add or update an override">
            <SelectField label="Page" name="path" required options={PAGES.map((p) => ({ value: p, label: p }))} />
            <TextField label="Title" name="title" required maxLength={70} hint="50–60 characters is ideal. The site name is appended automatically on inner pages." />
            <TextArea label="Meta description" name="description" required rows={3} maxLength={170} hint="140–160 characters is ideal." />
            <TextField label="Social share image URL" name="ogImageUrl" type="url" hint="Optional. 1200×630 recommended." />
            <div className="flex justify-end">
              <SubmitButton />
            </div>
          </FormSection>
        </AdminForm>

        <section className="h-fit rounded-sm border border-concrete-200 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold">Active overrides</h2>
          {overrides.length === 0 ? (
            <p className="mt-3 text-sm text-concrete-500">None. All pages use their built-in SEO copy.</p>
          ) : (
            <ul className="mt-4 divide-y divide-concrete-200">
              {overrides.map((o) => (
                <li key={o.id} className="flex items-start justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-concrete-500">{o.path}</p>
                    <p className="font-semibold text-ink">{o.title}</p>
                    <p className="text-sm text-concrete-600">{o.description}</p>
                  </div>
                  <AdminForm action={deleteSeo}>
                    <input type="hidden" name="id" value={o.id} />
                    <ConfirmButton variant="ghost" message="Remove this override?">
                      Remove
                    </ConfirmButton>
                  </AdminForm>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
