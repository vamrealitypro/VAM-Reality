import Link from "next/link";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group h-[244px] overflow-hidden rounded-[15px] border border-border bg-white shadow-[0_2px_8px_rgba(11,19,32,0.06)]">
      <Link href={`/work/${project.slug}`} className="block">
        <div
          className="h-[174px] bg-cover bg-center"
          style={{ backgroundImage: `url(${project.cover_url})` }}
        />
        <div className="flex h-[70px] items-center justify-between px-[18px]">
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
