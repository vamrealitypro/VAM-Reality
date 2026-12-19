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
  const buckets = useMemo(() => getInquiryBuckets(inquiryDates, asOf, range), [inquiryDates, asOf, range]);
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  const width = 760;
  const height = 190;
  const left = 42;
  const bottom = 20;
  const top = 8;
  const maxValue = Math.max(0, ...buckets.map((bucket) => bucket.count));
  const maxScale = Math.max(4, Math.ceil(maxValue / 4) * 4);
  const points = buckets.map((bucket, index) => {
    const x = left + (index / Math.max(1, buckets.length - 1)) * (width - left - 8);
    const y = top + (1 - bucket.count / maxScale) * (height - top - bottom);
    return { x, y, bucket };
  });
  const axisIndices = Array.from(new Set([0, Math.round((buckets.length - 1) / 4), Math.round((buckets.length - 1) / 2), Math.round((3 * (buckets.length - 1)) / 4), buckets.length - 1]));
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${left},170 ${line} 752,170`;
  const latest = points[points.length - 1];
  const latestLabelX = latest ? Math.max(left, Math.min(latest.x - 34, width - 76)) : 0;

  return (
    <section className="admin-panel admin-chart-panel">
      <div className="admin-panel-heading-row">
        <div>
          <h2>Inquiry Activity</h2>
          <p className="admin-panel-subtitle">New inquiries in the selected period</p>
        </div>
        <div className="admin-range" aria-label="Inquiry activity range">
          {ranges.map((item) => (
            <button key={item} type="button" className={range === item ? "active" : ""} onClick={() => setRange(item)} aria-pressed={range === item}>{item}</button>
          ))}
        </div>
      </div>
      {total === 0 ? (
        <div className="admin-chart-empty">No inquiries recorded for this period.</div>
      ) : (
        <svg className="admin-line-chart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={`Inquiry activity chart for ${range}`}>
          {[0, 1, 2, 3, 4].map((step) => {
            const value = (maxScale / 4) * step;
            const y = top + (1 - value / maxScale) * (height - top - bottom);
            return (
              <g key={step}>
                <line x1={left} x2="752" y1={y} y2={y} stroke="#edf1f6" strokeWidth="1" />
                <text x="34" y={y + 3} textAnchor="end" fill="#9aa5b5" fontSize="8">{value}</text>
              </g>
            );
          })}
          <polygon points={area} fill="#0875d1" opacity=".10" />
          <polyline points={line} fill="none" stroke="#0875d1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {latest && (
            <>
              <circle cx={latest.x} cy={latest.y} r="4" fill="#0875d1" stroke="#fff" strokeWidth="2" />
              <rect x={latestLabelX} y={Math.max(latest.y - 38, 4)} width="68" height="25" rx="5" fill="#14243a" />
              <text x={latestLabelX + 34} y={Math.max(latest.y - 22, 20)} textAnchor="middle" fill="#fff" fontSize="8">{latest.bucket.count}</text>
            </>
          )}
          {axisIndices.map((index) => {
            const point = points[index];
            return point ? (
              <text key={index} x={point.x} y="188" textAnchor={index === 0 ? "start" : index === buckets.length - 1 ? "end" : "middle"} fill="#9aa5b5" fontSize="8">{point.bucket.label}</text>
            ) : null;
          })}
        </svg>
      )}
    </section>
  );
}

const categoryColors = ["#0875d1", "#4ba3e3", "#77bfe9", "#9fd2ef", "#d0e8f7"];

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
  let accumulated = 0;
  const gradient = categories.map((category, index) => {
    const start = accumulated;
    accumulated += (category.count / Math.max(1, total)) * 100;
    return `${categoryColors[index % categoryColors.length]} ${start}% ${accumulated}%`;
  }).join(", ");

  return (
    <section className="admin-panel admin-donut-panel">
      <h2>Projects by Category</h2>
      <p className="admin-panel-subtitle">Share of current projects</p>
      {total === 0 ? (
        <div className="admin-category-empty">Project categories will appear here when you add projects.</div>
      ) : (
        <div className="admin-donut-wrap">
          <div className="admin-donut" style={{ background: `conic-gradient(${gradient})` }}>
            <div className="admin-donut-center">{total.toLocaleString()}<small>Total Projects</small></div>
          </div>
          <div className="admin-donut-legend">
            {categories.map((category, index) => (
              <div className="admin-donut-legend-row" key={category.label}>
                <span><i style={{ background: categoryColors[index % categoryColors.length] }} />{category.label}</span>
                <strong>{category.count} · {Math.round((category.count / total) * 100)}%</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function AdminDashboardContent({ projects, inquiryCount, inquiryDates, asOf, loadError }: Props) {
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
          <p className="admin-eyebrow">Studio Dashboard</p>
          <h1>Welcome back, Admin</h1>
          <p>Manage projects, services, inquiries and media for VAM.</p>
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
          <div className="admin-metrics">
            {metrics.map((metric) => (
              <article className="admin-metric" key={metric.label}>
                <div className="admin-metric-icon"><Icon name={metric.icon} /></div>
                <div>
                  <div className="admin-metric-label">{metric.label}</div>
                  <div className="admin-metric-value-row"><strong className="admin-metric-value">{metric.value.toLocaleString()}</strong></div>
                </div>
              </article>
            ))}
          </div>

          <div className="admin-analytics">
            <InquiryChart inquiryDates={inquiryDates} asOf={asOf} />
            <ProjectsByCategory projects={projects} />
          </div>

          <section className="admin-panel admin-table-panel">
            <div className="admin-table-heading">
              <div>
                <h2>Recent Projects</h2>
                <p className="admin-panel-subtitle">Latest projects and their current status</p>
              </div>
              <Link href="/admin/projects" className="admin-view-all">View All Projects →</Link>
            </div>
            <div className="admin-table-scroll">
              <table className="admin-project-table">
                <thead>
                  <tr><th>Project</th><th>Category</th><th>Client</th><th>Year</th><th>Status</th><th>Updated</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {recent.length === 0 ? (
                    <tr><td className="admin-projects-empty-cell" colSpan={7}>No projects yet. Add a project to see it here.</td></tr>
                  ) : recent.map((project) => (
                    <tr key={project.id}>
                      <td><div className="admin-project-name"><img className="admin-project-thumb" src={project.cover_url} alt="" />{project.title}</div></td>
                      <td>{project.category || "—"}</td>
                      <td>{project.client || "—"}</td>
                      <td>{project.year || "—"}</td>
                      <td><span className={`admin-status ${project.status === "published" ? "published" : "draft"}`}>{project.status === "published" ? "Published" : "Draft"}</span></td>
                      <td>{project.updated_at ? new Date(project.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
                      <td><Link href={`/admin/projects/${project.id}`} className="admin-project-edit" aria-label={`Edit ${project.title}`}>Edit</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
