"use client";

import Link from "next/link";
import type { Project } from "@/lib/types";
import { ImageFrame } from "@/components/ImageFrame";
import {
  getProjectImageFrameAtAspectRatio,
  PROJECT_CARD_ASPECT_RATIO
} from "@/lib/image-framing";

export function ProjectCard({ project }: { project: Project }) {
  const coverFrame = project.image_frames?.cover;
  const cardFrame = coverFrame
    ? getProjectImageFrameAtAspectRatio(coverFrame, PROJECT_CARD_ASPECT_RATIO)
    : null;
  const category = project.display_category ?? project.category;

  return (
    <Link
      href={`/work/${encodeURIComponent(project.slug)}`}
      className="project-card"
      aria-label={`View ${project.title}`}
    >
      <span className="project-card-media">
        {project.cover_url ? (
          <ImageFrame
            src={project.cover_url}
            alt={`${project.title} — ${category}`}
            frame={cardFrame}
            className="absolute inset-0"
            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          />
        ) : (
          <span className="project-card-image-empty" aria-hidden="true" />
        )}
      </span>
      <span className="project-card-content">
        <span className="project-card-category">{category}</span>
        <span className="project-card-title-row">
          <span className="project-card-title">{project.title}</span>
          <span className="project-card-arrow" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M4 16 16 4M8 4h8v8" />
            </svg>
          </span>
        </span>
      </span>
    </Link>
  );
}
