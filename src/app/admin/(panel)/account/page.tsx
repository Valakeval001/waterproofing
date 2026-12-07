import { AdminForm, SubmitButton } from "@/components/admin/AdminForm";
import { FormSection, TextField } from "@/components/admin/Fields";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/Button";
import { requireRole } from "@/lib/auth/session";
import { changePassword, signOutEverywhere } from "./actions";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const me = await requireRole("EDITOR");
  return (
    <>
      <AdminPageHeader title="My account" description={`${me.name} · ${me.email} · ${me.role.toLowerCase()}`} />
      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <AdminForm action={changePassword} resetOnSuccess>
          <FormSection title="Change password">
            <TextField label="Current password" name="current" type="password" required />
            <TextField label="New password" name="password" type="password" required hint="Min 12 chars, upper & lower case and a number." />
            <TextField label="Confirm new password" name="confirm" type="password" required />
            <SubmitButton>Change password</SubmitButton>
          </FormSection>
        </AdminForm>
        <section className="h-fit rounded-sm border border-concrete-200 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold">Sessions</h2>
          <p className="mt-1 text-sm text-concrete-500">Sign out of the admin panel on all devices, including this one.</p>
          <form action={signOutEverywhere} className="mt-6">
            <Button type="submit" variant="outline">
              Sign out everywhere
            </Button>
          </form>
        </section>
      </div>
    </>
  );
}
