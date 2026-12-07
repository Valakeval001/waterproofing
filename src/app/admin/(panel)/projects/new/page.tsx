import { AdminPageHeader } from "@/components/admin/PageHeader";
import { requireRole } from "@/lib/auth/session";
import { getProjectFormOptions } from "../data";
import { ProjectForm } from "../ProjectForm";

export const metadata = { title: "New project" };

export default async function NewProjectPage() {
  await requireRole("EDITOR");
  const options = await getProjectFormOptions();
  return (
    <>
      <AdminPageHeader title="New project" description="Add real projects with genuine site photographs." />
      <ProjectForm {...options} />
    </>
  );
}
