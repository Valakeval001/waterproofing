import type { Client } from "@prisma/client";
import { AdminForm, SubmitButton } from "@/components/admin/AdminForm";
import { FormSection, TextArea, TextField } from "@/components/admin/Fields";
import { MediaPicker, type PickerMedia } from "@/components/admin/MediaPicker";
import { saveClient } from "./actions";

export function ClientForm({ client, media }: { client?: Client; media: PickerMedia[] }) {
  return (
    <AdminForm action={saveClient} className="space-y-6">
      {client && <input type="hidden" name="id" value={client.id} />}
      <FormSection title="Company" description="Describe the relationship accurately. Don't imply a partnership or affiliation that hasn't been confirmed.">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Company name" name="name" required maxLength={120} defaultValue={client?.name} />
          <TextField label="URL slug" name="slug" maxLength={80} defaultValue={client?.slug} hint="Leave empty to generate from the name." />
          <TextField label="Website" name="website" type="url" maxLength={300} defaultValue={client?.website} placeholder="https://" />
          <TextField label="Sort order" name="sortOrder" type="number" defaultValue={client?.sortOrder ?? 0} />
        </div>
        <TextArea label="Description (internal / optional)" name="description" rows={3} maxLength={1000} defaultValue={client?.description} />
      </FormSection>
      <FormSection
        title="Logo"
        description="Upload the company's actual logo in Media first (transparent PNG or SVG-derived PNG works best). Without a logo, the name is shown in typeset form. Never use an invented or recreated logo."
      >
        <MediaPicker label="Company logo" name="logoId" media={media} defaultSelected={client?.logoId ? [client.logoId] : []} />
      </FormSection>
      <div className="flex justify-end">
        <SubmitButton>{client ? "Save changes" : "Create client"}</SubmitButton>
      </div>
    </AdminForm>
  );
}
