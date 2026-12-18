import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectCard";
import { homepageProjects } from "@/lib/data";

const services = [
  ["Immersive Experiences", "Multi-sensory worlds that connect", "people and stories."],
  ["Concerts", "Creative, technical and production", "for unforgettable live shows."],
  ["Projection Mapping", "Transforming spaces and surfaces", "into dynamic canvases."],
  ["Technical Production", "End-to-end production, systems", "integration and show execution."]
] as const;

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="pt-[20px]">
        <section className="container grid min-h-[369px] grid-cols-1 md:grid-cols-[510px_1fr] md:gap-[29px]">
          <div className="flex flex-col items-start px-[29px] pt-[32px]">
            <p className="mb-[20px] flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-navy">
              <span className="h-[2px] w-6 bg-blue" />
              Multimedia Design &amp; Execution Studio
            </p>
            <h1 className="text-[42px] font-normal leading-[0.95] tracking-[-0.06em] md:text-[58px]">
              Crafting Digital<br />Memories
            </h1>
            <p className="mt-[26px] max-w-[500px] text-[18px] leading-[1.45] tracking-[-0.03em] text-secondary">
              We create immersive digital experiences, concerts,<br />
              projection mapping and technical production<br />
              that move people and amplify brands.
            </p>
            <Link
              href="/work"
              className="mt-[24px] inline-flex h-[50px] w-[230px] items-center justify-center gap-3 rounded-[12px] bg-blue text-sm font-semibold text-white shadow-[0_5px_12px_rgba(0,110,201,.18)] transition hover:-translate-y-1 hover:bg-[#005ca8]"
            >
              View Our Work <span>→</span>
            </Link>
          </div>
          <div
            className="min-h-[369px] rounded-b-[18px] bg-cover bg-center md:rounded-r-[18px] md:rounded-bl-none"
            style={{ backgroundImage: "url(/assets/hero.jpg)" }}
            role="img"
            aria-label="Immersive concert production"
          />
        </section>

        <section id="services" className="container grid gap-[16px] pb-[45px] pt-[29px] md:grid-cols-2 lg:grid-cols-4">
          {services.map(([title, lineOne, lineTwo], index) => (
            <article key={title} className="flex min-h-[101px] items-center gap-4 rounded-[14px] border border-border bg-white px-[18px] py-[16px] shadow-[0_2px_8px_rgba(11,19,32,0.04)]">
              <div className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[12px] bg-[#edf6ff] text-blue">
                {index === 0 ? (
                  <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.6"><path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z"/><path d="m4 12 8 4.5 8-4.5M4 16.5l8 4.5 8-4.5"/></svg>
                ) : index === 1 ? (
                  <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.6"><path d="M9 18V5l11-2v13M9 9l11-2"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>
                ) : index === 2 ? (
                  <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.6"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.6"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M8 4v6M16 14v6"/></svg>
                )}
              </div>
              <div>
                <h2 className="text-[18px] font-semibold leading-[1.2]">{title}</h2>
                <p className="mt-1 text-[15px] leading-[1.35] text-secondary">{lineOne}<br />{lineTwo}</p>
              </div>
            </article>
          ))}
        </section>

        <section id="work" className="container pb-12">
          <div className="mb-[15px] flex h-[36px] items-end justify-between">
            <h2 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.04em]">Featured Projects</h2>
            <Link href="/work" className="text-[16px] font-medium text-blue">View All Work →</Link>
          </div>
          <div className="grid gap-[18px] md:grid-cols-2 xl:grid-cols-4">
            {homepageProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
