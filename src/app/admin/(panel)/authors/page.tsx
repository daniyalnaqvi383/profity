import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminAuthors } from "@/lib/admin-data";
import { deleteAuthor, saveAuthor } from "@/app/admin/actions";
import PageHeader from "@/components/admin/PageHeader";
import ActionForm from "@/components/admin/ActionForm";
import ImageField from "@/components/admin/ImageField";
import { ConfirmButton, hintCls, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Authors" };

export default async function Authors({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireAdmin();
  const { edit } = await searchParams;
  const authors = await adminAuthors();
  const a = authors.find((x) => x.id === Number(edit));
  return (
    <>
      <PageHeader title="Authors" description="Real author profiles with a photo, bio and social links show Google the experience behind your content (E-E-A-T)." />
      <div className="grid gap-6 px-6 py-6 lg:px-10 xl:grid-cols-[1fr_440px]">
        <ul className="grid gap-4 self-start sm:grid-cols-2">
          {authors.map((x) => (
            <li key={x.id} className={`rounded-xl border bg-white p-5 ${x.id === a?.id ? "border-brand" : "border-line"}`}>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {x.avatar ? <img src={x.avatar} alt="" className="h-12 w-12 rounded-full object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-full bg-surface font-bold">{x.name.charAt(0)}</span>}
                <div className="min-w-0">
                  <Link href={`/admin/authors?edit=${x.id}`} className="font-semibold hover:text-brand">{x.name}</Link>
                  <p className="truncate text-sm text-ink-2">{x.job_title || "No job title"}</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-ink-2">{x.bio || <span className="text-ok">Add a bio to build trust.</span>}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-ink-3">{x.post_count} posts</span>
                <form action={deleteAuthor}>
                  <input type="hidden" name="id" value={x.id} />
                  <ConfirmButton message={`Delete ${x.name}? Their posts will have no author.`}>Delete</ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
        <section className="rounded-xl border border-line bg-white p-5 self-start">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">{a ? `Edit ${a.name}` : "Add an author"}</h2>
            {a ? <Link href="/admin/authors" className="text-sm font-semibold text-brand">Add new instead</Link> : null}
          </div>
          <ActionForm key={a?.id ?? "new"} action={saveAuthor} submitLabel={a ? "Save author" : "Add author"} resetTo="/admin/authors">
            {a ? <input type="hidden" name="id" value={a.id} /> : null}
            <ImageField name="avatar" label="Photo" defaultValue={a?.avatar ?? ""} round />
            <div>
              <label className={labelCls} htmlFor="name">Name</label>
              <input id="name" name="name" required defaultValue={a?.name} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="job_title">Job title</label>
              <input id="job_title" name="job_title" defaultValue={a?.job_title} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="bio">Bio</label>
              <textarea id="bio" name="bio" rows={4} defaultValue={a?.bio} className={inputCls} />
              <p className={hintCls}>Two or three sentences on their experience and expertise.</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="expertise">Areas of expertise</label>
              <input id="expertise" name="expertise" defaultValue={a?.expertise} placeholder="SEO, content marketing, email marketing" className={inputCls} />
              <p className={hintCls}>Comma separated. Added to the author&rsquo;s structured data (knowsAbout) so Google connects them to these topics.</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="slug">URL slug</label>
              <input id="slug" name="slug" defaultValue={a?.slug} placeholder="Generated from the name" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="website">Website</label>
              <input id="website" name="website" type="url" defaultValue={a?.website} placeholder="https://" className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls} htmlFor="twitter">X handle</label>
                <input id="twitter" name="twitter" defaultValue={a?.twitter} placeholder="@handle" className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="linkedin">LinkedIn URL</label>
                <input id="linkedin" name="linkedin" type="url" defaultValue={a?.linkedin} className={inputCls} />
              </div>
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
