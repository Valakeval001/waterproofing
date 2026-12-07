import Image from "next/image";
import Link from "next/link";
import { AdminForm, ConfirmButton, SubmitButton } from "@/components/admin/AdminForm";
import { Checkbox } from "@/components/admin/Fields";
import { AdminPageHeader } from "@/components/admin/PageHeader";
import { hasRole, requireRole } from "@/lib/auth/session";
import { requireDb } from "@/lib/db";
import { features } from "@/lib/env";
import { cn } from "@/lib/utils";
import { deleteMedia, updateMedia, uploadMedia } from "./actions";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ folder?: string }> }) {
  const user = await requireRole("EDITOR");
  const { folder } = await searchParams;
  const db = requireDb();
  const [assets, folders] = await Promise.all([
    db.mediaAsset.findMany({
      where: folder ? { folder } : undefined,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { serviceHeroes: true, serviceImages: true, projectCovers: true, projectImages: true, industries: true, clientLogos: true } } },
    }),
    db.mediaAsset.groupBy({ by: ["folder"], _count: true, orderBy: { folder: "asc" } }),
  ]);
  const canDelete = hasRole(user.role, "ADMIN");

  return (
    <>
      <AdminPageHeader title="Media library" description="Project photographs and imagery. Images are optimised automatically when displayed." />

      <section className="mb-8 rounded-sm border border-concrete-200 bg-white p-6">
        <h2 className="font-bold">Upload images</h2>
        {!features.cloudinary ? (
          <p className="mt-2 text-sm text-concrete-600">Uploads are disabled until CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are set.</p>
        ) : (
          <AdminForm action={uploadMedia} resetOnSuccess className="mt-4 grid gap-4 lg:grid-cols-4 lg:items-end">
            <div className="lg:col-span-2">
              <label htmlFor="files" className="field-label">
                Images (JPEG, PNG, WebP, AVIF · max 10 MB each · up to 10)
              </label>
              <input id="files" name="files" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple required className="field-input file:mr-3 file:rounded-xs file:border-0 file:bg-navy-900 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-white" />
            </div>
            <div>
              <label htmlFor="alt" className="field-label">
                Alt text
              </label>
              <input id="alt" name="alt" required minLength={3} maxLength={200} placeholder="Describe what the photo shows" className="field-input" />
            </div>
            <div>
              <label htmlFor="folder" className="field-label">
                Folder
              </label>
              <input id="folder" name="folder" defaultValue="projects" maxLength={40} className="field-input" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-4">
              <Checkbox label="Stock / third-party image" name="isRepresentative" hint="Shown with a 'Representative image' label on the website." />
              <SubmitButton>Upload</SubmitButton>
            </div>
          </AdminForm>
        )}
      </section>

      <nav aria-label="Folders" className="mb-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/media" className={cn("rounded-sm border px-3 py-1.5 font-semibold", !folder ? "border-navy-900 bg-navy-900 text-white" : "border-concrete-300 bg-white")}>
          All
        </Link>
        {folders.map((f) => (
          <Link
            key={f.folder}
            href={`/admin/media?folder=${encodeURIComponent(f.folder)}`}
            className={cn("rounded-sm border px-3 py-1.5 font-semibold", folder === f.folder ? "border-navy-900 bg-navy-900 text-white" : "border-concrete-300 bg-white")}
          >
            {f.folder} <span className="opacity-60">({f._count})</span>
          </Link>
        ))}
      </nav>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {assets.map((a) => {
          const uses = Object.values(a._count).reduce((x, y) => x + y, 0);
          return (
            <li key={a.id} className="overflow-hidden rounded-sm border border-concrete-200 bg-white">
              <div className="relative aspect-[4/3] bg-concrete-200">
                <Image src={a.url} alt={a.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" unoptimized={a.url.endsWith(".svg")} />
                {a.isRepresentative && <span className="absolute left-2 top-2 rounded-xs bg-black/60 px-1.5 py-0.5 text-[10px] text-white">Stock</span>}
              </div>
              <div className="p-4">
                <p className="mb-3 text-xs text-concrete-500">
                  {a.width}×{a.height} · {a.folder} · used {uses}×
                </p>
                {a.credit && <p className="-mt-2 mb-3 break-words text-[11px] text-concrete-500">Licence: {a.credit}</p>}
                <AdminForm action={updateMedia} className="space-y-3">
                  <input type="hidden" name="id" value={a.id} />
                  <label className="sr-only" htmlFor={`alt-${a.id}`}>
                    Alt text
                  </label>
                  <textarea id={`alt-${a.id}`} name="alt" defaultValue={a.alt} rows={2} maxLength={200} className="field-input text-sm" />
                  <div className="flex items-center gap-2">
                    <label className="sr-only" htmlFor={`folder-${a.id}`}>
                      Folder
                    </label>
                    <input id={`folder-${a.id}`} name="folder" defaultValue={a.folder} className="field-input !py-1.5 text-sm" />
                  </div>
                  <Checkbox label="Stock / representative" name="isRepresentative" defaultChecked={a.isRepresentative} />
                  <SubmitButton variant="outline" className="h-9 w-full text-sm">
                    Save
                  </SubmitButton>
                </AdminForm>
                {canDelete && uses === 0 && (
                  <AdminForm action={deleteMedia} className="mt-2">
                    <input type="hidden" name="id" value={a.id} />
                    <ConfirmButton message="Delete this image permanently?" variant="ghost">
                      Delete image
                    </ConfirmButton>
                  </AdminForm>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {assets.length === 0 && <p className="rounded-sm border border-dashed border-concrete-300 p-10 text-center text-sm text-concrete-500">No images in this folder.</p>}
    </>
  );
}
