import { AdminPageHeader } from "@/components/admin/PageHeader";
import { getMediaOptions } from "@/lib/admin/helpers";
import { requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { ServiceForm } from "../ServiceForm";

export const metadata = { title: "New service" };

export default async function NewServicePage() {
  await requireRole("EDITOR");
  const [media, groups] = await Promise.all([getMediaOptions(), requireDb().service.findMany({ distinct: ["group"], select: { group: true } })]);
  return (
    <>
      <AdminPageHeader title="New service" description="Only add services Vala actually provides." />
      <ServiceForm media={media} groups={groups.map((g) => g.group)} />
    </>
  );
}
