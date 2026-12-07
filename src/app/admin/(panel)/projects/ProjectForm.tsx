import type { Project, ProjectImage } from "@prisma/client";
import { AdminForm, SubmitButton } from "@/components/admin/AdminForm";
import { Checkbox, FormSection, LinesField, SelectField, TextArea, TextField } from "@/components/admin/Fields";
import { MediaPicker, type PickerMedia } from "@/components/admin/MediaPicker";
import { saveProject } from "./actions";
import { parseStoredWorkItems } from "@/lib/content/work-items";
import { WORK_ITEM_SLOTS } from "@/lib/validation/admin";

type ProjectFull = Project & { images: ProjectImage[]; services: { id: string }[]; categories: { categoryId: string }[] };
type Option = { id: string; name: string };

export function ProjectForm({
  project,
  media,
  categories,
  clients,
  industries,
  services,
}: {
  project?: ProjectFull;
  media: PickerMedia[];
  categories: Option[];
  clients: Option[];
  industries: Option[];
  services: { id: string; title: string }[];
}) {
  const linked = new Set(project?.services.map((s) => s.id));
  const inCategory = new Set(project?.categories.map((c) => c.categoryId));
  const existingItems = parseStoredWorkItems(project?.workItems);
  return (
    <AdminForm action={saveProject} className="space-y-6">
      {project && <input type="hidden" name="id" value={project.id} />}

      <FormSection title="Basics">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Project title" name="title" required maxLength={140} defaultValue={project?.title} />
          <TextField label="URL slug" name="slug" maxLength={80} defaultValue={project?.slug} hint="Leave empty to generate from the title." />
          <SelectField
            label="Client / company"
            name="clientId"
            defaultValue={project?.clientId}
            options={clients.map((c) => ({ value: c.id, label: c.name }))}
            placeholder="None (Vala site work)"
            hint="Manage companies under Clients."
          />
          <SelectField label="Sector / industry" name="industryId" defaultValue={project?.industryId} options={industries.map((c) => ({ value: c.id, label: c.name }))} placeholder="Not specified" />
          <TextField label="Location" name="location" maxLength={120} defaultValue={project?.location} placeholder="e.g. Goregaon, Mumbai" />
          <TextField label="Year completed" name="completedYear" type="number" defaultValue={project?.completedYear} />
        </div>
        <TextArea label="Summary" name="summary" required rows={2} maxLength={300} defaultValue={project?.summary} />
      </FormSection>

      <FormSection title="Service categories" description="Used for the portfolio filter. The first ticked (by category order) is shown as the primary category.">
        <fieldset>
          <legend className="sr-only">Categories</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Checkbox key={c.id} label={c.name} name="categoryIds" value={c.id} defaultChecked={inCategory.has(c.id)} />
            ))}
          </div>
        </fieldset>
      </FormSection>

      <FormSection title="Case study">
        <TextArea label="Project overview" name="description" required rows={5} defaultValue={project?.description} hint="Separate paragraphs with a blank line." />
        <LinesField label="Scope of work" name="scope" defaultValue={project?.scope} rows={5} />
        <TextArea label="Challenges" name="challenges" rows={3} defaultValue={project?.challenges} />
        <TextArea label="Technical execution" name="solution" rows={3} defaultValue={project?.solution} hint="Only verified technical details." />
        <TextArea label="Results" name="results" rows={3} defaultValue={project?.results} hint="Only include verified outcomes." />
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Work executed" name="workExecuted" maxLength={120} defaultValue={project?.workExecuted} placeholder="e.g. Bitumen Roll Waterproofing" hint="Shown as a highlight on the project page." />
          <TextArea label="Purpose" name="purpose" rows={2} maxLength={500} defaultValue={project?.purpose} hint="Why the work was done. Verified wording only." />
        </div>
        <fieldset>
          <legend className="field-label">Services used</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <Checkbox key={s.id} label={s.title} name="serviceIds" value={s.id} defaultChecked={linked.has(s.id)} />
            ))}
          </div>
        </fieldset>
      </FormSection>

      <FormSection
        title="Work items"
        description="Distinct pieces of work done on this project, shown in this order. Leave a slot's title and description empty to skip it. Tick 'Highlight' to show an item as a highlighted sub-item of the one above it."
      >
        {Array.from({ length: Math.min(WORK_ITEM_SLOTS, existingItems.length + 2) }, (_, i) => {
          const item = existingItems[i];
          return (
            <fieldset key={i} className="rounded-sm border border-concrete-200 p-4 sm:p-5">
              <legend className="px-1 text-sm font-bold text-ink">{item ? `Item ${i + 1}: ${item.title}` : `Item ${i + 1} (optional)`}</legend>
              <div className="grid gap-4 md:grid-cols-3">
                <TextField label="Title" name={`workItems.${i}.title`} id={`wi-${i}-title`} maxLength={120} defaultValue={item?.title} />
                <TextField label="Category" name={`workItems.${i}.category`} id={`wi-${i}-category`} maxLength={80} defaultValue={item?.category} placeholder="e.g. Terrace Waterproofing" />
                <TextField label="Work executed" name={`workItems.${i}.workExecuted`} id={`wi-${i}-exec`} maxLength={160} defaultValue={item?.workExecuted} />
              </div>
              <TextArea label="Description" name={`workItems.${i}.description`} id={`wi-${i}-desc`} rows={2} maxLength={1200} defaultValue={item?.description} className="mt-4" />
              <div className="mt-4 grid gap-4 md:grid-cols-2 md:items-end">
                <SelectField
                  label="Photo"
                  name={`workItems.${i}.imageId`}
                  id={`wi-${i}-image`}
                  defaultValue={item?.imageId}
                  options={media.map((m) => ({ value: m.id, label: `${m.isRepresentative ? "[Stock] " : ""}${m.alt}`.slice(0, 90) }))}
                  placeholder="No photo"
                />
                <Checkbox label="Highlight (sub-item of the item above)" name={`workItems.${i}.highlight`} defaultChecked={item?.highlight} />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <TextField label="Video URL" name={`workItems.${i}.videoUrl`} id={`wi-${i}-video`} maxLength={500} defaultValue={item?.videoUrl} placeholder="/videos/name.mp4" hint="Shown under this item; plays silently when in view." />
                <TextField label="Video section title" name={`workItems.${i}.videoTitle`} id={`wi-${i}-vtitle`} maxLength={120} defaultValue={item?.videoTitle} placeholder={item ? `${item.title} – Project in Action` : "e.g. Terrace Waterproofing – Project in Action"} />
                <SelectField
                  label="Video poster (thumbnail)"
                  name={`workItems.${i}.videoPosterId`}
                  id={`wi-${i}-vposter`}
                  defaultValue={item?.videoPosterId}
                  options={media.map((m) => ({ value: m.id, label: `${m.isRepresentative ? "[Stock] " : ""}${m.alt}`.slice(0, 90) }))}
                  placeholder="No poster"
                />
              </div>
            </fieldset>
          );
        })}
      </FormSection>

      <FormSection title="Project video" description="Footage of the actual work, shown in a 'Project Work in Action' section. Use an MP4 (H.264) placed in /public/videos, or an https link (e.g. a Cloudinary video URL). It never autoplays.">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Video URL" name="videoUrl" maxLength={500} defaultValue={project?.videoUrl} placeholder="/videos/project-name.mp4" />
          <TextField label="Video section title" name="videoTitle" maxLength={120} defaultValue={project?.videoTitle} placeholder="Project Work in Action" />
        </div>
        <MediaPicker label="Video poster (thumbnail)" name="videoPosterId" media={media} defaultSelected={project?.videoPosterId ? [project.videoPosterId] : []} />
      </FormSection>

      <FormSection title="Photographs" description="Use real project photographs. Stock images are labelled automatically.">
        <MediaPicker label="Cover image" name="coverImageId" media={media} defaultSelected={project?.coverImageId ? [project.coverImageId] : []} />
        <MediaPicker label="Execution photographs" name="imageIds" multiple media={media} defaultSelected={project?.images.sort((a, b) => a.sortOrder - b.sortOrder).map((i) => i.mediaId)} />
      </FormSection>

      <FormSection title="SEO & publishing">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="SEO title" name="seoTitle" maxLength={70} defaultValue={project?.seoTitle} />
          <TextField label="Sort order" name="sortOrder" type="number" defaultValue={project?.sortOrder ?? 0} />
        </div>
        <TextArea label="SEO description" name="seoDescription" rows={2} maxLength={170} defaultValue={project?.seoDescription} />
        <div className="flex flex-wrap gap-8">
          <Checkbox label="Featured on homepage" name="featured" defaultChecked={project?.featured} />
          <Checkbox label="Published" name="published" defaultChecked={project?.published} />
        </div>
      </FormSection>

      <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-concrete-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>{project ? "Save changes" : "Create project"}</SubmitButton>
      </div>
    </AdminForm>
  );
}
