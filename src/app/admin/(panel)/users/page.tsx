import { AdminForm, SubmitButton } from "@/components/admin/AdminForm";
import { Checkbox, FormSection, SelectField, TextField } from "@/components/admin/Fields";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { createUser, resetUserPassword, updateUser } from "./actions";

export const metadata = { title: "Users" };

const ROLES = [
  { value: "EDITOR", label: "Editor: services, projects, media, testimonials" },
  { value: "ADMIN", label: "Admin: + enquiries, website content, SEO" },
  { value: "OWNER", label: "Owner: + user management" },
];

export default async function UsersPage() {
  const me = await requireRole("OWNER");
  const users = await requireDb().adminUser.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
    select: { id: true, name: true, email: true, role: true, isActive: true, lastLoginAt: true, lockedUntil: true },
  });

  return (
    <>
      <AdminPageHeader title="Users" description="Who can access the admin panel, and what they can do." />
      <div className="grid gap-6 xl:grid-cols-3">
        <ul className="space-y-4 xl:col-span-2">
          {users.map((u) => (
            <li key={u.id} className="rounded-sm border border-concrete-200 bg-white p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold text-ink">
                  {u.name} {u.id === me.id && <span className="text-xs text-concrete-500">(you)</span>}
                </p>
                <p className="text-xs text-concrete-500">
                  {u.email} · last sign-in {u.lastLoginAt ? formatDate(u.lastLoginAt, true) : "never"}
                  {u.lockedUntil && u.lockedUntil > new Date() && <span className="ml-2 font-semibold text-red-700">locked</span>}
                </p>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <AdminForm action={updateUser} className="space-y-3">
                  <input type="hidden" name="id" value={u.id} />
                  <SelectField label="Role" name="role" id={`role-${u.id}`} defaultValue={u.role} options={ROLES} />
                  <Checkbox label="Active" name="isActive" defaultChecked={u.isActive} />
                  <SubmitButton variant="outline">Update</SubmitButton>
                </AdminForm>
                <AdminForm action={resetUserPassword} resetOnSuccess className="space-y-3">
                  <input type="hidden" name="id" value={u.id} />
                  <TextField label="New password" name="password" id={`pw-${u.id}`} type="password" hint="Min 12 chars, upper & lower case and a number." />
                  <SubmitButton variant="outline">Reset password</SubmitButton>
                </AdminForm>
              </div>
            </li>
          ))}
        </ul>
        <AdminForm action={createUser} resetOnSuccess>
          <FormSection title="Add user">
            <TextField label="Name" name="name" id="new-name" required />
            <TextField label="Email" name="email" id="new-email" type="email" required />
            <SelectField label="Role" name="role" id="new-role" defaultValue="EDITOR" options={ROLES} />
            <TextField label="Temporary password" name="password" id="new-password" type="password" required hint="Min 12 chars, upper & lower case and a number." />
            <SubmitButton>Create user</SubmitButton>
          </FormSection>
        </AdminForm>
      </div>
    </>
  );
}
