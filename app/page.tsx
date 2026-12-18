import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectCard";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/site-settings";
import { getPublishedProjects } from "@/lib/projects";

const services = [
  ["Immersive Experiences", "Multi-sensory worlds that connect", "people and stories."],
  ["Concerts", "Creative, technical and production", "for unforgettable live shows."],
  ["Projection Mapping", "Transforming spaces and surfaces", "into dynamic canvases."],
  ["Technical Production", "End-to-end production, systems", "integration and show execution."]
] as const;

export default async function HomePage() {
  const settings = await getSiteSettings();
  const projects = await getPublishedProjects();
  let siteServices: Array<{ title: string; description: string; capabilities?: string[] }> = [];
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await createClient();
    const { data } = await supabase.from("services").select("title,description,capabilities").limit(4);
    siteServices = (data as typeof siteServices) ?? [];
  }
  if (siteServices.length === 0) siteServices = services.map(([title, lineOne, lineTwo]) => ({ title, description: `${lineOne} ${lineTwo}` }));
  return (
    <>
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <section className="container home-hero grid min-h-[369px] grid-cols-1 md:grid-cols-[510px_1fr] md:gap-[29px]">
          <div className="flex flex-col items-start px-[29px] pt-[32px]">
            <p className="hero-eyebrow mb-[20px] flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-navy">
              <span className="h-[2px] w-6 bg-blue" />
              {settings.hero_eyebrow}
            </p>
            <h1 className="hero-title font-normal tracking-[-0.06em]">
              {settings.hero_headline}
            </h1>
            <p className="hero-description mt-[26px] max-w-[500px] leading-[1.45] tracking-[-0.03em] text-secondary">
              {settings.hero_description}
            </p>
            <Link
              href={settings.hero_cta_url}
              className="mt-[24px] inline-flex h-[50px] w-[230px] items-center justify-center gap-3 rounded-[12px] bg-blue text-sm font-semibold text-white shadow-[0_5px_12px_rgba(0,110,201,.18)] transition hover:-translate-y-1 hover:bg-[#005ca8]"
            >
              {settings.hero_cta_text} <span>→</span>
            </Link>
          </div>
          <div
            className="min-h-[369px] rounded-b-[18px] bg-cover bg-center md:rounded-r-[18px] md:rounded-bl-none"
            style={{ backgroundImage: `url(${settings.hero_image_url || "/assets/hero.jpg"})` }}
            role="img"
            aria-label="Immersive concert production"
          />
        </section>

        <section id="services" className="container grid gap-[16px] pb-[45px] pt-[29px] md:grid-cols-2 lg:grid-cols-4">
          {siteServices.map((service, index) => (
            <article key={service.title} className="flex min-h-[101px] items-center gap-4 rounded-[14px] border border-border bg-white px-[18px] py-[16px] shadow-[0_2px_8px_rgba(11,19,32,0.04)]">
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
                <h2 className="text-[18px] font-semibold leading-[1.2]">{service.title}</h2>
                <p className="mt-1 text-[15px] leading-[1.35] text-secondary">{service.description}</p>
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
            {projects.slice(0, 4).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
