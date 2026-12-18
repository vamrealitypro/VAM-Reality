import { saveProject } from "@/app/admin/actions";
import type { Project } from "@/lib/types";

const categories = [
  "Concerts",
  "Product Launches",
  "Corporate Events",
  "Projection Mapping",
  "Technical Production",
  "Installations"
] as const;

export function ProjectEditor({ project }: { project?: Project }) {
  return (
    <form action={saveProject} className="grid gap-6 xl:grid-cols-[2fr_1fr]">
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <div className="grid gap-5 rounded-[14px] border border-border bg-white p-6">
        <label className="grid gap-2 text-sm font-medium">Project title<input required name="title" defaultValue={project?.title} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium">URL slug<input required name="slug" defaultValue={project?.slug} className="rounded-lg border border-border px-4 py-3" /></label>
        <div className="grid gap-5 sm:grid-cols-3">
          <label className="grid gap-2 text-sm font-medium">Category<select required name="category" defaultValue={project?.category} className="rounded-lg border border-border px-4 py-3">
            <option value="">Select category</option>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select></label>
          <label className="grid gap-2 text-sm font-medium">Client<input name="client" defaultValue={project?.client} className="rounded-lg border border-border px-4 py-3" /></label>
          <label className="grid gap-2 text-sm font-medium">Year<input required type="number" name="year" defaultValue={project?.year ?? new Date().getFullYear()} className="rounded-lg border border-border px-4 py-3" /></label>
        </div>
        <label className="grid gap-2 text-sm font-medium">Description<textarea required name="description" rows={7} defaultValue={project?.description} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium">SEO title<input name="seo_title" defaultValue={project?.seo_title ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium">SEO description<textarea name="seo_description" rows={3} defaultValue={project?.seo_description ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
      </div>

      <div className="grid content-start gap-5">
        <div className="rounded-[14px] border border-border bg-white p-6">
          <label className="grid gap-2 text-sm font-medium">Cover image URL<input required name="cover_url" defaultValue={project?.cover_url} className="rounded-lg border border-border px-4 py-3" /></label>
          <label className="mt-5 grid gap-2 text-sm font-medium">Gallery URLs<textarea name="gallery_urls" rows={5} defaultValue={project?.gallery_urls.join("\n")} className="rounded-lg border border-border px-4 py-3" /></label>
          <label className="mt-5 grid gap-2 text-sm font-medium">Video URL<input name="video_url" defaultValue={project?.video_url ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
          <label className="mt-5 flex items-center gap-3 text-sm font-medium"><input type="checkbox" name="featured" defaultChecked={project?.featured} /> Featured project</label>
        </div>
        <div className="flex flex-wrap gap-3">
          <button name="status" value="draft" type="submit" className="rounded-[12px] border border-border bg-white px-5 py-3 text-sm font-semibold">Save Draft</button>
          <button name="status" value="published" type="submit" className="rounded-[12px] bg-blue px-5 py-3 text-sm font-semibold text-white">Publish Project</button>
        </div>
      </div>
    </form>
  );
}
