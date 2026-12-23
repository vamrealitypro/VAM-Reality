"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ImageFrame } from "@/components/ImageFrame";
import type { Project } from "@/lib/types";

type FilterIconName = "all" | "music" | "layers" | "screen" | "gear";
type ProjectFilter = { label: string; count: number; category: string; icon: FilterIconName };

function FilterIcon({ name }: { name: FilterIconName }) {
  if (name === "all") return null;
  if (name === "music") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.6"><path d="M9 18V5l10-2v13M9 9l10-2"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/></svg>;
  }
  if (name === "layers") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.6"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  }
  if (name === "screen") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.6"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="m8 21 4-3 4 3"/></svg>;
  }
  if (name === "gear") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.6"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.12 2.12-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.04 1.56V20h-3v-.09A1.7 1.7 0 0 0 10.66 18.35a1.7 1.7 0 0 0-1.88.34l-.06.06-2.12-2.12.06-.06A1.7 1.7 0 0 0 7 14.69a1.7 1.7 0 0 0-1.56-1.04H5v-3h.44A1.7 1.7 0 0 0 7 9.61a1.7 1.7 0 0 0-.34-1.88l-.06-.06L8.72 5.55l.06.06A1.7 1.7 0 0 0 10.66 6a1.7 1.7 0 0 0 1.04-1.56V4h3v.44A1.7 1.7 0 0 0 15.74 6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.12 2.12-.06.06A1.7 1.7 0 0 0 19.4 9.66a1.7 1.7 0 0 0 1.56 1.04H21v3h-.44A1.7 1.7 0 0 0 19.4 15Z"/></svg>;
  }
  return null;
}

export function WorkExplorer({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("all");
  const filters = useMemo<ProjectFilter[]>(() => {
    const categoryCounts = new Map<string, number>();
    for (const project of projects) {
      categoryCounts.set(project.category, (categoryCounts.get(project.category) ?? 0) + 1);
    }

    return [
      { label: "All Work", count: projects.length, category: "all", icon: "all" },
      ...[...categoryCounts.entries()]
        .sort(([first], [second]) => first.localeCompare(second))
        .map(([category, count]) => {
          const normalized = category.toLowerCase();
          const icon: FilterIconName = normalized.includes("concert")
            ? "music"
            : normalized.includes("projection") || normalized.includes("mapping")
              ? "screen"
              : normalized.includes("technical")
                ? "gear"
                : "layers";
          return { label: category, count, category, icon };
        })
    ];
  }, [projects]);
  const visible =
    filter === "all"
      ? projects
      : projects.filter((project) => project.category === filter);

  return (
    <>
      <div className="site-card work-container mt-[15px] min-h-[67px] rounded-[15px] border border-border bg-white px-[8px] py-[8px]">
        <div className="flex min-h-[49px] flex-wrap items-center gap-[8px]">
          {filters.map((item) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={filter === item.category}
              onClick={() => setFilter(item.category)}
              className={`flex h-[44px] shrink-0 items-center gap-[8px] whitespace-nowrap rounded-full border px-[16px] text-[13px] font-medium shadow-[0_2px_8px_rgba(11,19,32,0.12)] transition ${
                filter === item.category
                  ? "border-blue bg-blue text-white"
                  : "border-border bg-white text-navy hover:border-blue hover:text-blue"
              }`}
            >
              <FilterIcon name={item.icon} />
              <span>{item.label} ({item.count})</span>
            </button>
          ))}
        </div>
      </div>

      <section
        aria-label="Selected projects"
        className="work-container mt-[21px] grid grid-cols-1 gap-[16px] pb-[32px] md:grid-cols-2 xl:grid-cols-3"
      >
        {visible.map((project) => (
          <article
            key={project.id}
            className={`site-card group relative overflow-hidden rounded-[15px] ${project.image_frames?.cover ? "" : "h-[225px]"}`}
            style={project.image_frames?.cover
              ? { aspectRatio: String(project.image_frames.cover.aspectRatio) }
              : undefined}
          >
            <Link href={`/work/${encodeURIComponent(project.slug)}`} className="relative block h-full" aria-label={`View ${project.title}`}>
              {project.cover_url ? (
                <ImageFrame
                  src={project.cover_url}
                  alt={`${project.title} — ${project.display_category ?? project.category}`}
                  frame={project.image_frames?.cover}
                  className="absolute inset-0"
                  sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 534px"
                />
              ) : (
                <span className="absolute inset-0 bg-slate-200" aria-hidden="true" />
              )}
              <div className="absolute inset-x-0 bottom-0 h-[105px] bg-gradient-to-t from-navy/90 to-transparent" />
              <div className="absolute bottom-[18px] left-[20px] right-[70px] z-10 text-white">
                <h2 className="line-clamp-2 break-words text-[clamp(16px,5vw,21px)] font-semibold leading-[1.1]">{project.title}</h2>
                <div className="mt-[8px] flex flex-wrap items-center gap-[8px] text-[13px] leading-[1.2]">
                  <span aria-hidden="true" className="text-[15px]">
                    {project.category === "Concerts" ? "♫" : project.category === "Projection Mapping" ? "▧" : project.category === "Technical Production" ? "⚙" : "◇"}
                  </span>
                  <span>{project.display_category ?? project.category}</span>
                  <span aria-hidden="true" className="h-[12px] w-px bg-white/55" />
                  {project.services && <span>{project.services}</span>}
                </div>
              </div>
              <span
                aria-hidden="true"
                className="absolute bottom-[16px] right-[16px] z-10 grid h-[33px] w-[33px] place-items-center rounded-full bg-white text-[20px] text-blue"
              >
                →
              </span>
            </Link>
          </article>
        ))}
        {visible.length === 0 && (
          <p className="site-card col-span-full rounded-[14px] border border-border bg-white px-5 py-8 text-center text-secondary">
            No published projects are available yet.
          </p>
        )}
      </section>
    </>
  );
}
