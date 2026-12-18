import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { DeleteProjectButton } from "@/components/DeleteProjectButton";

export default async function ProjectsAdminPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
  const projects = data ?? [];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">Content</p><h1 className="mt-2 text-3xl font-semibold">Projects</h1></div>
        <Link href="/admin/projects/new" className="rounded-[12px] bg-blue px-5 py-3 text-sm font-semibold text-white">Add Project</Link>
      </div>
      <div className="mt-8 grid gap-4">
        {projects.map((project) => (
          <article key={project.id} className="flex flex-col items-start gap-4 rounded-[14px] border border-border bg-white p-5 sm:flex-row sm:items-center">
            <div className="h-16 w-24 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${project.cover_url})` }} />
            <div className="min-w-0 flex-1"><h2 className="font-semibold">{project.title}</h2><p className="mt-1 text-xs text-secondary">{project.category} · {project.year} · {project.status}</p></div>
            <div className="flex w-full gap-2 sm:w-auto">
              <Link href={`/admin/projects/${project.id}`} className="rounded-lg border border-border px-4 py-2 text-sm">Edit</Link>
              <DeleteProjectButton id={project.id} />
            </div>
          </article>
        ))}
        {projects.length === 0 && <p className="rounded-[14px] border border-border bg-white p-8 text-sm text-secondary">No projects yet. Add your first project.</p>}
      </div>
    </div>
  );
}
