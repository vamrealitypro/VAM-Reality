"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RefreshRetryButton } from "@/components/RouteRecovery";
import type { Project } from "@/lib/types";

export type AdminDashboardProject = Pick<
  Project,
  "id" | "title" | "category" | "client" | "year" | "cover_url" | "status" | "created_at" | "updated_at"
>;

type Props = {
  projects: AdminDashboardProject[];
  inquiryCount: number;
  inquiryDates: string[];
  asOf: string;
  displayName: string;
  loadError?: string;
};

function Icon({ name }: { name: "layers" | "draft" | "mail" | "active" }) {
  if (name === "layers") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  if (name === "draft") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>;
  if (name === "mail") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-4 2.7-7 6-7s6 3 6 7M14 14c3.5 0 6 2.2 6 5"/></svg>;
}

const ranges = ["7D", "30D", "90D", "1Y"] as const;
type Range = (typeof ranges)[number];
type InquiryBucket = { start: Date; count: number; label: string };

function getInquiryBuckets(dates: string[], asOf: string, range: Range): InquiryBucket[] {
  const end = new Date(asOf);
  end.setUTCHours(0, 0, 0, 0);

  if (range === "1Y") {
    const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 11, 1));
    const buckets = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + index, 1));
      return { start: date, count: 0, label: date.toLocaleString("en-US", { month: "short", timeZone: "UTC" }) };
    });

    for (const value of dates) {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) continue;
      date.setUTCHours(0, 0, 0, 0);
      if (date < start || date > end) continue;
      const index = (date.getUTCFullYear() - start.getUTCFullYear()) * 12 + date.getUTCMonth() - start.getUTCMonth();
      if (buckets[index]) buckets[index].count += 1;
    }

    return buckets;
  }

  const bucketCount = range === "7D" ? 7 : range === "30D" ? 30 : 13;
  const daysPerBucket = range === "90D" ? 7 : 1;
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (range === "90D" ? 89 : bucketCount - 1));
  const buckets = Array.from({ length: bucketCount }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() + index * daysPerBucket);
    return {
      start: date,
      count: 0,
      label: `${date.toLocaleString("en-US", { month: "short", timeZone: "UTC" })} ${date.getUTCDate()}`
    };
  });

  for (const value of dates) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) continue;
    date.setUTCHours(0, 0, 0, 0);
    if (date < start || date > end) continue;
    const day = Math.floor((date.getTime() - start.getTime()) / 86400000);
    const index = Math.floor(day / daysPerBucket);
    if (buckets[index]) buckets[index].count += 1;
  }

  return buckets;
}

function InquiryChart({ inquiryDates, asOf }: { inquiryDates: string[]; asOf: string }) {
  const [range, setRange] = useState<Range>("30D");
  const [activeBucket, setActiveBucket] = useState<InquiryBucket | null>(null);
  const buckets = useMemo(() => getInquiryBuckets(inquiryDates, asOf, range), [inquiryDates, asOf, range]);
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  const maxValue = Math.max(0, ...buckets.map((bucket) => bucket.count));
  const maxScale = Math.max(4, Math.ceil(maxValue / 4) * 4);
  const axisValues = [maxScale, Math.round(maxScale * .75), Math.round(maxScale * .5), Math.round(maxScale * .25), 0];

  return (
    <section className="admin-panel admin-chart-panel admin-dashboard-section">
      <div className="admin-panel-heading-row">
        <div>
          <h2>Inquiry Activity</h2>
          <p className="admin-panel-subtitle">New inquiries in the selected period</p>
        </div>
        <div className="admin-range" aria-label="Inquiry activity range">
          {ranges.map((item) => (
            <button key={item} type="button" className={range === item ? "active" : ""} onClick={() => { setRange(item); setActiveBucket(null); }} aria-pressed={range === item}>{item}</button>
          ))}
        </div>
      </div>
      {total === 0 ? (
        <div className="admin-chart-empty">No inquiries recorded for this period.</div>
      ) : (
        <div className="admin-bar-chart" role="img" aria-label={`Inquiry activity chart for ${range}`}>
          <div className="admin-bar-chart-axis" aria-hidden="true">
            {axisValues.map((value) => <span key={value}>{value}</span>)}
          </div>
          <div className="admin-bar-chart-content">
            <div className="admin-bar-chart-plot">
              {buckets.map((bucket) => (
                <button
                  type="button"
                  key={bucket.start.toISOString()}
                  className="admin-bar-chart-item"
                  aria-label={`${bucket.label}: ${bucket.count} inquiries`}
                  onMouseEnter={() => setActiveBucket(bucket)}
                  onMouseLeave={() => setActiveBucket(null)}
                  onFocus={() => setActiveBucket(bucket)}
                  onBlur={() => setActiveBucket(null)}
                  onTouchStart={() => setActiveBucket(bucket)}
                  onClick={() => setActiveBucket(bucket)}
                >
                  <span className="admin-bar-chart-track">
                    {bucket.count > 0 && <span className="admin-bar-chart-bar" style={{ height: `${(bucket.count / maxScale) * 100}%` }} />}
                  </span>
                  {activeBucket?.start.getTime() === bucket.start.getTime() && (
                    <span className="admin-bar-chart-tooltip" role="tooltip">{bucket.label}: {bucket.count}</span>
                  )}
                </button>
              ))}
            </div>
            <div className="admin-bar-chart-labels" aria-hidden="true">
              {buckets.map((bucket, index) => {
                const labelEvery = buckets.length > 12
                  ? Math.ceil(buckets.length / 6)
                  : buckets.length > 7
                    ? Math.ceil(buckets.length / 6)
                    : 1;
                const showLabel = index === 0
                  || index === buckets.length - 1
                  || (index % labelEvery === 0 && (buckets.length !== 30 || index < 25));
                const position = (index / Math.max(1, buckets.length - 1)) * 100;
                const transform = index === 0
                  ? "translateX(0)"
                  : index === buckets.length - 1
                    ? "translateX(-100%)"
                    : "translateX(-50%)";
                return (
                  <span
                    key={bucket.start.toISOString()}
                    style={{ left: `${position}%`, transform }}
                  >
                    {showLabel ? bucket.label : ""}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function ProjectsByCategory({ projects }: { projects: AdminDashboardProject[] }) {
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of projects) {
      const category = project.category.trim() || "Uncategorized";
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const visible = ranked.slice(0, 5).map(([label, count]) => ({ label, count }));
    if (ranked.length > 5) {
      visible.push({ label: "Other", count: ranked.slice(5).reduce((sum, [, count]) => sum + count, 0) });
    }
    return visible;
  }, [projects]);
  const total = projects.length;

  return (
    <section className="admin-panel admin-mix-panel admin-dashboard-section">
      <h2>Projects by Category</h2>
      <p className="admin-panel-subtitle">Share of current projects</p>
      {total === 0 ? (
        <div className="admin-category-empty">Project categories will appear here when you add projects.</div>
      ) : (
        <div className="admin-mix-list">
          {categories.map((category) => {
            const percentage = Math.round((category.count / total) * 100);
            return (
              <div className="admin-mix-row" key={category.label}>
                <div className="admin-mix-label">
                  <span>{category.label}</span>
                  <strong>{category.count} · {percentage}%</strong>
                </div>
                <div className="admin-mix-track" aria-hidden="true">
                  <span style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function QuickActions() {
  return (
    <section className="admin-panel admin-quick-actions admin-dashboard-section" aria-labelledby="quick-actions-title">
      <h2 id="quick-actions-title">Quick Actions</h2>
      <div className="admin-quick-actions-grid">
        <Link href="/admin/projects/new" className="admin-quick-action">
          <span className="admin-quick-action-icon" aria-hidden="true">+</span>
          <span>Add Project</span>
        </Link>
        <Link href="/admin/services" className="admin-quick-action">
          <span className="admin-quick-action-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2M3 12h18"/></svg>
          </span>
          <span>Manage Services</span>
        </Link>
        <Link href="/admin/media" className="admin-quick-action">
          <span className="admin-quick-action-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>
          </span>
          <span>Upload Image</span>
        </Link>
      </div>
    </section>
  );
}

export function AdminDashboardContent({ projects, inquiryCount, inquiryDates, asOf, displayName, loadError }: Props) {
  const publishedCount = projects.filter((project) => project.status === "published").length;
  const draftCount = projects.filter((project) => project.status === "draft").length;
  const metrics = [
    { label: "Total Projects", value: projects.length, icon: "layers" as const },
    { label: "Published Projects", value: publishedCount, icon: "active" as const },
    { label: "Inquiries", value: inquiryCount, icon: "mail" as const },
    { label: "Draft Projects", value: draftCount, icon: "draft" as const }
  ];
  const recent = projects.slice(0, 5);

  return (
    <div className="admin-dashboard">
      <div className="admin-heading-row">
        <div>
          <h1>Studio overview</h1>
          <p>Manage your projects and inquiries.</p>
        </div>
        <Link href="/admin/projects/new" className="admin-add-project">+ Add Project</Link>
      </div>

      {loadError ? (
        <section className="admin-panel admin-data-error" role="alert">
          <h2>Live dashboard data unavailable</h2>
          <p>{loadError}</p>
          <RefreshRetryButton label="Retry loading dashboard" />
        </section>
      ) : (
        <>
          <section className="admin-metrics" aria-label="Dashboard statistics">
            {metrics.map((metric) => (
              <article className="admin-metric" key={metric.label}>
                <div className="admin-metric-icon"><Icon name={metric.icon} /></div>
                <div>
                  <div className="admin-metric-label">{metric.label}</div>
                  <div className="admin-metric-value-row"><strong className="admin-metric-value">{metric.value.toLocaleString("en-US")}</strong></div>
                </div>
              </article>
            ))}
          </section>

          <div className="admin-dashboard-grid">
            <div className="admin-analytics-row">
              <ProjectsByCategory projects={projects} />
              <InquiryChart inquiryDates={inquiryDates} asOf={asOf} />
            </div>
            <section className="admin-panel admin-table-panel admin-dashboard-recent">
            <div className="admin-table-heading">
              <div>
                <h2>Recent Projects</h2>
                <p className="admin-panel-subtitle">Latest projects and their current status</p>
              </div>
              <Link href="/admin/projects" className="admin-view-all">View All Projects →</Link>
            </div>
            <div className="admin-recent-project-table hidden lg:block">
              <div className="admin-table-scroll">
                <table className="admin-project-table">
                <thead>
                  <tr><th>Project</th><th>Category</th><th>Year</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {recent.length === 0 ? (
                    <tr><td className="admin-projects-empty-cell" colSpan={5}>No projects yet. Add a project to see it here.</td></tr>
                  ) : recent.map((project) => (
                    <tr key={project.id}>
                      <td><div className="admin-project-name" title={`Client: ${project.client || "Not provided"}. Updated: ${project.updated_at ? new Date(project.updated_at).toLocaleDateString("en-US", { timeZone: "UTC" }) : "Date not available"}`}><img className="admin-project-thumb" src={project.cover_url} alt="" /><span>{project.title}</span></div></td>
                      <td>{project.category || "Not set"}</td>
                      <td>{project.year || "Not set"}</td>
                      <td><span className={`admin-status ${project.status === "published" ? "published" : "draft"}`}>{project.status === "published" ? "Published" : "Draft"}</span></td>
                      <td><Link href={`/admin/projects/${project.id}`} className="admin-project-edit" aria-label={`Edit ${project.title}`}>Edit</Link></td>
                    </tr>
                  ))}
                </tbody>
                </table>
              </div>
            </div>
            <div className="admin-recent-project-list block lg:hidden">
              <div className="admin-recent-project-cards">
                {recent.length === 0 ? (
                  <p className="admin-projects-empty-cell">No projects yet. Add a project to see it here.</p>
                ) : recent.map((project) => (
                  <article className="admin-recent-project-card" key={`mobile-${project.id}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={project.cover_url} alt="" />
                    <div>
                      <h3>{project.title}</h3>
                      <p>{project.category || "Uncategorized"} · {project.year || "Year not set"}</p>
                      <span className={`admin-status ${project.status === "published" ? "published" : "draft"}`}>{project.status === "published" ? "Published" : "Draft"}</span>
                    </div>
                    <Link href={`/admin/projects/${project.id}`} className="admin-project-edit" aria-label={`Edit ${project.title}`}>Edit</Link>
                  </article>
                ))}
              </div>
            </div>
            </section>
            <QuickActions />
          </div>
        </>
      )}
    </div>
  );
}
