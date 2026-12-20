import Link from "next/link";
import type { Project } from "@/lib/types";
import { ImageFrame } from "@/components/ImageFrame";

export function ProjectCard({ project }: { project: Project }) {
  const coverFrame = project.image_frames?.cover;
  return (
    <article className={`site-card group overflow-hidden rounded-[15px] border border-border bg-white shadow-[0_2px_8px_rgba(11,19,32,0.06)] ${coverFrame ? "" : "h-[244px]"}`}>
      <Link href={`/work/${project.slug}`} className="block">
        <div
          className={`relative overflow-hidden ${coverFrame ? "" : "h-[174px]"}`}
          style={coverFrame ? { aspectRatio: String(coverFrame.aspectRatio) } : undefined}
        >
          {project.cover_url && (
            <ImageFrame
              src={project.cover_url}
              alt=""
              frame={project.image_frames?.cover}
              className="absolute inset-0"
              sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 25vw"
            />
          )}
        </div>
        <div className="flex min-h-[70px] items-center justify-between px-[18px] py-2">
          <div>
            <h3 className="text-[18px] font-semibold leading-[1.2]">{project.title}</h3>
            <p className="mt-1 text-[15px] leading-[1.2] text-secondary">{project.category}</p>
          </div>
          <span className="text-[24px] leading-none text-blue">→</span>
        </div>
      </Link>
    </article>
  );
}
