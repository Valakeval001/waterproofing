import "server-only";
import { getMediaOptions } from "@/lib/admin/helpers";
import { requireDb } from "@/lib/db";

export async function getProjectFormOptions() {
  const db = requireDb();
  const [media, categories, clients, industries, services] = await Promise.all([
    getMediaOptions(),
    db.projectCategory.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.client.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    db.industry.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.service.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } }),
  ]);
  return { media, categories, clients, industries, services };
}
