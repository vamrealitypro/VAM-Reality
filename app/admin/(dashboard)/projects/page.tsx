import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { DeleteProjectButton } from "@/components/DeleteProjectButton";
import { RefreshRetryButton } from "@/components/RouteRecovery";

export default async function ProjectsAdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
  const projects = data ?? [];
  return (
    <div className="admin-projects-page">
      <div className="admin-projects-heading">
        <div>
          <p>Content</p>
          <h1>Projects</h1>
          <span className="admin-projects-help">
            Published projects marked Featured appear on the homepage. If none are featured, all published projects appear.
          </span>
        </div>
        <Link href="/admin/projects/new" className="admin-projects-add">+ Add Project</Link>
      </div>

      {error ? (
        <section className="admin-projects-empty" role="alert">
          <h2>Projects could not be loaded</h2>
          <p>Check the database connection and permissions, then reload this page.</p>
          <RefreshRetryButton label="Retry loading projects" />
        </section>
      ) : projects.length === 0 ? (
        <section className="admin-projects-empty" aria-labelledby="projects-empty-title">
          <div className="admin-projects-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="8.5" cy="9" r="1.5" />
              <path d="m21 16-5-5L5 20" />
            </svg>
          </div>
          <h2 id="projects-empty-title">No projects yet</h2>
          <p>Add your first project to showcase VAM&apos;s work on the website.</p>
          <Link href="/admin/projects/new" className="admin-projects-empty-button">+ Add Your First Project</Link>
        </section>
      ) : (
        <section className="admin-projects-panel" aria-label="Projects">
          <div className="admin-projects-table-wrap">
            <table className="admin-projects-table">
              <thead><tr><th>Project</th><th>Category</th><th>Year</th><th>Status</th><th>Homepage</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id}>
                    <td><div className="admin-projects-project"><div className="admin-projects-thumb" style={project.cover_url ? { backgroundImage: `url(${project.cover_url})` } : undefined} /><strong>{project.title}</strong></div></td>
                    <td>{project.category || "—"}</td>
                    <td>{project.year || "—"}</td>
                    <td><span className={`admin-projects-status ${project.status === "published" ? "published" : "draft"}`}>{project.status === "published" ? "Published" : "Draft"}</span></td>
                    <td><span className={`admin-projects-status ${project.featured ? "featured" : "not-featured"}`}>{project.featured ? "Featured" : "Not featured"}</span></td>
                    <td><div className="admin-projects-actions"><Link href={`/admin/projects/${project.id}`} className="admin-projects-edit">Edit</Link><DeleteProjectButton id={project.id} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
