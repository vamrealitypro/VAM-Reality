"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DeleteProjectButton } from "@/components/DeleteProjectButton";
import type { Project } from "@/lib/types";

type Props = {
  projects: Project[];
  notification?: string;
};

function statusLabel(status: Project["status"]) {
  return status === "published" ? "Published" : "Draft";
}

export function AdminProjectsManager({ projects, notification }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const categories = useMemo(
    () => [...new Set(projects.map((project) => project.category).filter(Boolean))].sort(),
    [projects]
  );
  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesQuery = !normalizedQuery
        || [project.title, project.category, project.client, String(project.year)]
          .some((value) => String(value ?? "").toLowerCase().includes(normalizedQuery));
      return matchesQuery
        && (category === "all" || project.category === category)
        && (status === "all" || project.status === status);
    });
  }, [projects, query, category, status]);

  return (
    <div className="admin-projects-page">
      {notification && <p className="admin-projects-notification" role="status">{notification}</p>}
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

      {projects.length === 0 ? (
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
        <>
          <div className="admin-projects-toolbar" role="search">
            <label>
              <span>Search projects</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, category, client or year" />
            </label>
            <label>
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="all">All categories</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label>
              <span>Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
            <span className="admin-projects-result-count">{visible.length} of {projects.length}</span>
          </div>

          {visible.length === 0 ? (
            <p className="admin-projects-filter-empty">No projects match those filters.</p>
          ) : (
            <>
              <section className="admin-projects-panel admin-projects-desktop" aria-label="Projects">
                <div className="admin-projects-table-wrap">
                  <table className="admin-projects-table">
                    <thead><tr><th>Project</th><th>Category</th><th>Year</th><th>Status</th><th>Homepage</th><th aria-label="Actions" /></tr></thead>
                    <tbody>
                      {visible.map((project) => (
                        <tr key={project.id}>
                          <td>
                            <div className="admin-projects-project">
                              <div className="admin-projects-thumb" style={project.cover_url ? { backgroundImage: `url(${project.cover_url})` } : undefined} />
                              <strong>{project.title}</strong>
                            </div>
                          </td>
                          <td>{project.category || "Not set"}</td>
                          <td>{project.year || "Not set"}</td>
                          <td><span className={`admin-projects-status ${project.status}`}>{statusLabel(project.status)}</span></td>
                          <td><span className={`admin-projects-status ${project.featured ? "featured" : "not-featured"}`}>{project.featured ? "Featured" : "Not featured"}</span></td>
                          <td>
                            <div className="admin-projects-actions">
                              <Link href={`/admin/projects/${project.id}`} className="admin-projects-edit">Edit</Link>
                              <details className="admin-context-menu">
                                <summary aria-label={`More actions for ${project.title}`}>•••</summary>
                                <div><DeleteProjectButton id={project.id} title={project.title} /></div>
                              </details>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="admin-project-mobile-list" aria-label="Projects">
                {visible.map((project) => (
                  <article className="admin-project-mobile-card" key={project.id}>
                    <div className="admin-project-mobile-main">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={project.cover_url} alt="" />
                      <div>
                        <h2>{project.title}</h2>
                        <p>{project.category || "Uncategorized"} <span aria-hidden="true">·</span> {project.year || "Year not set"}</p>
                      </div>
                    </div>
                    <div className="admin-project-mobile-badges">
                      <span className={`admin-projects-status ${project.status}`}>{statusLabel(project.status)}</span>
                      <span className={`admin-projects-status ${project.featured ? "featured" : "not-featured"}`}>{project.featured ? "Featured" : "Not featured"}</span>
                    </div>
                    <div className="admin-project-mobile-actions">
                      <Link href={`/admin/projects/${project.id}`} className="admin-projects-edit">Edit project</Link>
                      <details className="admin-context-menu">
                        <summary aria-label={`More actions for ${project.title}`}>More</summary>
                        <div><DeleteProjectButton id={project.id} title={project.title} /></div>
                      </details>
                    </div>
                  </article>
                ))}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
