import type { MediaAsset, Service, ServiceImage, ServiceVideo } from "@prisma/client";
import { AdminForm, SubmitButton } from "@/components/admin/AdminForm";
import { Checkbox, FormSection, LinesField, SelectField, TextArea, TextField } from "@/components/admin/Fields";
import { MediaPicker, type PickerMedia } from "@/components/admin/MediaPicker";
import { saveService } from "./actions";
import { SERVICE_VIDEO_SLOTS } from "@/lib/validation/admin";

type ServiceWithImages = Service & { images: (ServiceImage & { media: MediaAsset })[]; videos: ServiceVideo[] };

export function ServiceForm({ service, media, groups }: { service?: ServiceWithImages; media: PickerMedia[]; groups: string[] }) {
  return (
    <AdminForm action={saveService} className="space-y-6">
      {service && <input type="hidden" name="id" value={service.id} />}

      <FormSection title="Basics">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Title" name="title" required defaultValue={service?.title} maxLength={120} />
          <TextField label="Short title" name="shortTitle" required defaultValue={service?.shortTitle} maxLength={60} hint="Used in menus and cards." />
          <TextField label="URL slug" name="slug" defaultValue={service?.slug} maxLength={80} hint="Leave empty to generate from the title. Changing it breaks existing links." />
          <div>
            <TextField label="Menu group" name="group" required defaultValue={service?.group} maxLength={40} hint={`Existing: ${groups.join(", ") || "none"}`} />
          </div>
        </div>
        <TextArea label="Summary" name="summary" required rows={2} maxLength={300} defaultValue={service?.summary} hint="One or two sentences for cards and search results." />
      </FormSection>

      <FormSection title="Content">
        <TextArea label="Overview" name="overview" required rows={6} defaultValue={service?.overview} hint="Separate paragraphs with a blank line." />
        <LinesField label="Common problems addressed" name="problems" defaultValue={service?.problems} rows={4} />
        <LinesField label="Work includes (scope of work, optional)" name="scope" defaultValue={service?.scope} rows={4} hint="One item per line, e.g. Floor tile installation." />
        <TextArea label="Technical solution (optional)" name="solution" rows={4} defaultValue={service?.solution} />
        <div className="grid gap-5 md:grid-cols-3">
          <LinesField label="Working method (steps, optional)" name="methods" defaultValue={service?.methods} rows={7} />
          <LinesField label="Materials & systems" name="materials" defaultValue={service?.materials} rows={7} hint="Only list materials you actually use." />
          <LinesField label="Application areas" name="applications" defaultValue={service?.applications} rows={7} />
        </div>
      </FormSection>

      <FormSection title="Images">
        <MediaPicker label="Hero image" name="heroImageId" media={media} defaultSelected={service?.heroImageId ? [service.heroImageId] : []} />
        <MediaPicker label="Gallery" name="galleryIds" multiple media={media} defaultSelected={service?.images.map((i) => i.mediaId)} />
      </FormSection>

      <FormSection
        title="Service videos"
        description="Footage of this service being carried out, shown in this order in a 'Work in Action' section (e.g. 1: Roof Cleaning & Preparation, 2: Completed Waterproofing Work). Use MP4 files in /public/videos or https links. Each plays silently only when scrolled into view. Leave the URL empty to remove a video."
      >
        {Array.from({ length: SERVICE_VIDEO_SLOTS }, (_, i) => {
          const v = service?.videos[i];
          return (
            <fieldset key={i} className="rounded-sm border border-concrete-200 p-4 sm:p-5">
              <legend className="px-1 text-sm font-bold text-ink">{v ? `Video ${i + 1}: ${v.title ?? v.url}` : `Video ${i + 1} (optional)`}</legend>
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label="Video URL" name={`videos.${i}.url`} id={`sv-${i}-url`} maxLength={500} defaultValue={v?.url} placeholder="/videos/name.mp4" />
                <TextField label="Heading" name={`videos.${i}.title`} id={`sv-${i}-title`} maxLength={120} defaultValue={v?.title} placeholder="e.g. Roof Cleaning & Preparation" />
              </div>
              <TextArea label="Description" name={`videos.${i}.description`} id={`sv-${i}-desc`} rows={2} maxLength={400} defaultValue={v?.description} className="mt-4" />
              <SelectField
                label="Poster (thumbnail)"
                name={`videos.${i}.posterId`}
                id={`sv-${i}-poster`}
                defaultValue={v?.posterId}
                options={media.map((m) => ({ value: m.id, label: `${m.isRepresentative ? "[Stock] " : ""}${m.alt}`.slice(0, 90) }))}
                placeholder="No poster"
                className="mt-4"
              />
            </fieldset>
          );
        })}
      </FormSection>

      <FormSection title="SEO & publishing">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="SEO title" name="seoTitle" maxLength={70} defaultValue={service?.seoTitle} hint="Max 70 characters. Defaults to the title." />
          <TextField label="Sort order" name="sortOrder" type="number" defaultValue={service?.sortOrder ?? 0} hint="Lower numbers appear first." />
        </div>
        <TextArea label="SEO description" name="seoDescription" rows={2} maxLength={170} defaultValue={service?.seoDescription} hint="Max 170 characters. Defaults to the summary." />
        <Checkbox label="Published" name="published" defaultChecked={service?.published ?? false} hint="Only published services appear on the website." />
      </FormSection>

      <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-concrete-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>{service ? "Save changes" : "Create service"}</SubmitButton>
      </div>
    </AdminForm>
  );
}
