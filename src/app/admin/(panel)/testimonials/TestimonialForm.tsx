import type { Testimonial } from "@prisma/client";
import { AdminForm, SubmitButton } from "@/components/admin/AdminForm";
import { Checkbox, SelectField, TextArea, TextField } from "@/components/admin/Fields";
import { saveTestimonial } from "./actions";

export function TestimonialForm({ testimonial, projects }: { testimonial?: Testimonial; projects: { id: string; title: string }[] }) {
  return (
    <AdminForm action={saveTestimonial} resetOnSuccess={!testimonial} className="grid gap-5">
      {testimonial && <input type="hidden" name="id" value={testimonial.id} />}
      <div className="grid gap-5 md:grid-cols-3">
        <TextField label="Client name" name="clientName" required maxLength={100} defaultValue={testimonial?.clientName} />
        <TextField label="Role / designation" name="clientRole" maxLength={100} defaultValue={testimonial?.clientRole} placeholder="e.g. Secretary" />
        <TextField label="Company / society" name="company" maxLength={120} defaultValue={testimonial?.company} />
      </div>
      <TextArea label="Feedback (verbatim)" name="quote" required rows={4} maxLength={1200} defaultValue={testimonial?.quote} hint="Use the client's own words. Do not edit or invent feedback." />
      <div className="grid gap-5 md:grid-cols-3">
        <SelectField label="Related project" name="projectId" defaultValue={testimonial?.projectId} options={projects.map((p) => ({ value: p.id, label: p.title }))} placeholder="None" />
        <TextField label="Sort order" name="sortOrder" type="number" defaultValue={testimonial?.sortOrder ?? 0} />
      </div>
      <TextArea label="Verification note (internal)" name="sourceNote" rows={2} maxLength={500} defaultValue={testimonial?.sourceNote} hint="How/when this feedback was received, e.g. 'WhatsApp message 12 Jan, permission given by phone'. Never shown publicly." />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Checkbox label="Published" name="published" defaultChecked={testimonial?.published} hint="Only publish with the client's permission." />
        <SubmitButton>{testimonial ? "Save changes" : "Add testimonial"}</SubmitButton>
      </div>
    </AdminForm>
  );
}
