"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Project } from "@/lib/types";

type Props = {
  projects: Project[];
  inquiryCount: number;
  isDemoProjects: boolean;
  isDemoInquiries: boolean;
};

function Icon({ name }: { name: "layers" | "eye" | "mail" | "active" }) {
  if (name === "layers") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  if (name === "eye") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>;
  if (name === "mail") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-4 2.7-7 6-7s6 3 6 7M14 14c3.5 0 6 2.2 6 5"/></svg>;
}

const ranges = ["7D", "30D", "90D", "1Y"] as const;
const chartSets: Record<(typeof ranges)[number], number[]> = {
  "7D": [6400, 7200, 6800, 9100, 8600, 11200, 12400],
  "30D": [4200, 5100, 4700, 6100, 5800, 7600, 7100, 8300, 7900, 9400, 8800, 10300, 9600, 11200, 10600, 11800, 10900, 12800, 12100, 13400, 12900, 14200, 13700, 14800, 14300, 15600, 15100, 16200, 15800, 17200],
  "90D": [3500, 4200, 3900, 5200, 5600, 6100, 6800, 7200, 6900, 8400, 9100, 9800, 10400, 11200, 10800, 12100, 12900, 13700, 14500, 15200, 14900],
  "1Y": [2800, 4100, 3600, 5200, 6800, 6400, 7900, 9100, 8700, 11200, 12800, 15100]
};

function ViewsChart() {
  const [range, setRange] = useState<(typeof ranges)[number]>("30D");
  const values = chartSets[range];
  const chart = useMemo(() => {
    const width = 760;
    const height = 190;
    const left = 42;
    const bottom = 20;
    const top = 8;
    const max = 18000;
    const usableWidth = width - left - 8;
    const usableHeight = height - top - bottom;
    const points = values.map((value, index) => {
      const x = left + (index / Math.max(1, values.length - 1)) * usableWidth;
      const y = top + (1 - value / max) * usableHeight;
      return [x, y] as const;
    });
    return { width, height, left, points, area: `${points.map((p) => p.join(",")).join(" ")}`, bottom };
  }, [values]);
  const latest = chart.points[chart.points.length - 1];

  return (
    <section className="admin-panel admin-chart-panel">
      <div className="admin-panel-heading-row">
        <div>
          <h2>Project Views</h2>
          <p className="admin-panel-subtitle">Total views across all projects <span className="demo-label">Demo</span></p>
        </div>
        <div className="admin-range" aria-label="Chart range">
          {ranges.map((item) => (
            <button key={item} type="button" className={range === item ? "active" : ""} onClick={() => setRange(item)} aria-pressed={range === item}>{item}</button>
          ))}
        </div>
      </div>
      <svg className="admin-line-chart" viewBox={`0 0 ${chart.width} ${chart.height}`} preserveAspectRatio="none" role="img" aria-label={`Demo project views chart for ${range}`}>
        {[0, 2000, 4000, 6000, 8000, 10000, 12000, 14000, 16000].map((tick) => {
          const y = 8 + (1 - tick / 18000) * (chart.height - 28);
          return (
            <g key={tick}>
              <line x1="42" x2="752" y1={y} y2={y} stroke="#edf1f6" strokeWidth="1" />
              <text x="34" y={y + 3} textAnchor="end" fill="#9aa5b5" fontSize="8">{tick === 0 ? "0" : `${tick / 1000}k`}</text>
            </g>
          );
        })}
        <polygon points={`42,170 ${chart.area} 752,170`} fill="#0875d1" opacity=".10" />
        <polyline points={chart.area} fill="none" stroke="#0875d1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {latest && (
          <>
            <circle cx={latest[0]} cy={latest[1]} r="4" fill="#0875d1" stroke="#fff" strokeWidth="2" />
            <rect x={Math.min(latest[0] - 34, 710)} y={Math.max(latest[1] - 38, 4)} width="68" height="25" rx="5" fill="#14243a" />
            <text x={Math.min(latest[0], 744)} y={Math.max(latest[1] - 22, 20)} textAnchor="middle" fill="#fff" fontSize="8">{values[values.length - 1].toLocaleString()}</text>
          </>
        )}
        {["Mar 1", "Mar 5", "Mar 10", "Mar 15", "Mar 20", "Mar 25", "Mar 30"].map((label, index) => (
          <text key={label} x={42 + index * ((752 - 42) / 6)} y="188" textAnchor={index === 0 ? "start" : index === 6 ? "end" : "middle"} fill="#9aa5b5" fontSize="8">{label}</text>
        ))}
      </svg>
    </section>
  );
}

export function AdminDashboardContent({ projects, inquiryCount, isDemoProjects, isDemoInquiries }: Props) {
  const publishedCount = projects.filter((project) => project.status === "published").length;
  const metrics = [
    { label: "Total Projects", value: projects.length.toLocaleString(), trend: isDemoProjects ? "DEMO" : "—", icon: "layers" as const, demo: isDemoProjects },
    { label: "Project Views", value: "248,320", trend: "DEMO", icon: "eye" as const, demo: true },
    { label: "Inquiries", value: inquiryCount.toLocaleString(), trend: isDemoInquiries ? "DEMO" : "—", icon: "mail" as const, demo: isDemoInquiries },
    { label: "Active Projects", value: publishedCount.toLocaleString(), trend: isDemoProjects ? "DEMO" : "—", icon: "active" as const, demo: isDemoProjects }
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
        <div className="admin-heading-actions">
          <span className="admin-bell admin-heading-bell" aria-label="Notifications">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
            </svg>
            <i className="admin-bell-dot" aria-hidden="true" />
          </span>
          <span className="admin-heading-profile"><span className="admin-avatar">AD</span><span>Admin <b aria-hidden="true">⌄</b></span></span>
        </div>
        <Link href="/admin/projects/new" className="admin-add-project">+ Add Project</Link>
      </div>

      <div className="admin-metrics">
        {metrics.map((metric) => (
          <article className="admin-metric" key={metric.label}>
            <div className="admin-metric-icon"><Icon name={metric.icon} /></div>
            <div>
              <div className="admin-metric-label">{metric.label}{metric.demo && <span className="demo-label" style={{ marginLeft: 5 }}>Demo</span>}</div>
              <div className="admin-metric-value-row"><strong className="admin-metric-value">{metric.value}</strong><span className="admin-metric-trend">{metric.trend}</span></div>
            </div>
            <small className="admin-metric-period">vs. previous period</small>
          </article>
        ))}
      </div>

      <div className="admin-analytics">
        <ViewsChart />
        <section className="admin-panel admin-donut-panel">
          <h2>Project Views by Type</h2>
          <p className="admin-panel-subtitle">Share of total project views (last 30 days) <span className="demo-label">Demo</span></p>
          <div className="admin-donut-wrap">
            <div className="admin-donut"><div className="admin-donut-center">248,320<small>Total Views</small></div></div>
            <div className="admin-donut-legend">
              {[
                ["#0875d1", "Concerts", "38%"],
                ["#4ba3e3", "Projection Mapping", "24%"],
                ["#77bfe9", "Brand & Corporate", "20%"],
                ["#9fd2ef", "Technical Production", "12%"],
                ["#d0e8f7", "Immersive Experiences", "6%"]
              ].map(([color, label, percent]) => (
                <div className="admin-donut-legend-row" key={label}>
                  <span><i style={{ background: color }} />{label}</span>
                  <strong>{percent}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="admin-panel admin-table-panel">
        <div className="admin-table-heading">
          <div>
            <h2>Recent Projects</h2>
            <p className="admin-panel-subtitle">Latest projects and their current status {isDemoProjects && <span className="demo-label">Demo rows</span>}</p>
          </div>
          <Link href="/admin/projects" className="admin-view-all">View All Projects →</Link>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-project-table">
            <thead>
              <tr><th>Project</th><th>Service Type</th><th>Client</th><th>Views</th><th>Status</th><th>Updated</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {recent.map((project) => (
                <tr key={project.id}>
                  <td><div className="admin-project-name"><img className="admin-project-thumb" src={project.cover_url} alt="" />{project.title}</div></td>
                  <td>{project.display_category ?? project.category}</td>
                  <td>{project.client || "—"}</td>
                  <td>{isDemoProjects ? "DEMO" : "—"}</td>
                  <td><span className={`admin-status ${project.status === "published" ? "published" : "completed"}`}>{project.status === "published" ? "Published" : "Draft"}</span></td>
                  <td>{isDemoProjects ? "—" : project.updated_at ? new Date(project.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
                  <td><button type="button" className="admin-actions" aria-label={`Actions for ${project.title}`}>•••</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
