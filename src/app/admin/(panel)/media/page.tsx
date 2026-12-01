import { requireAdmin } from "@/lib/auth";
import { adminMedia } from "@/lib/admin-data";
import { deleteMedia, updateMediaAlt } from "@/app/admin/actions";
import PageHeader from "@/components/admin/PageHeader";
import MediaUploader from "@/components/admin/MediaUploader";
import { ConfirmButton } from "@/components/admin/ui";

export const metadata = { title: "Media" };

export default async function MediaPage() {
  await requireAdmin();
  const items = await adminMedia(500);
  return (
    <>
      <PageHeader title="Media library" description="Every upload is converted to WebP, resized to a maximum of 1920 px and given an SEO-friendly file name." actions={<MediaUploader />} />
      <div className="px-6 py-6 lg:px-10">
        {items.length === 0 ? <p className="text-ink-2">No images yet. Upload your first one.</p> : null}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {items.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-xl border border-line bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${m.filename}`} alt={m.alt} loading="lazy" className="aspect-video w-full bg-surface object-cover" />
              <div className="space-y-2 p-3">
                <p className="truncate text-xs font-medium" title={m.filename}>/media/{m.filename}</p>
                <p className="text-xs text-ink-3">{m.width} × {m.height}, {(m.size / 1024).toFixed(0)} KB</p>
                <form action={updateMediaAlt} className="flex gap-2">
                  <input type="hidden" name="id" value={m.id} />
                  <input name="alt" defaultValue={m.alt} placeholder="Alt text" aria-label="Alt text" className="h-8 min-w-0 flex-1 rounded-md border border-line px-2 text-xs focus:border-brand focus:outline-none" />
                  <button className="h-8 rounded-md bg-surface px-2.5 text-xs font-semibold hover:bg-line">Save</button>
                </form>
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={m.id} />
                  <ConfirmButton message="Delete this image? Posts that use it will show a broken image." className="text-xs font-semibold text-bad hover:underline">Delete</ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
