import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectCard";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ContentImage } from "@/components/ContentImage";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";
import { getFeaturedProjects } from "@/lib/projects";
import { getServices } from "@/lib/services";

export default async function HomePage() {
  await connection();
  const [settings, projects, siteServices] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(),
    getServices()
  ]);
  const heroImageFrame = settings.content_image_frames.hero_image_url;
  return (
    <>
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <section
          className="container home-hero grid min-h-[369px] grid-cols-1 md:grid-cols-[510px_1fr] md:gap-[29px]"
        >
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
            {settings.hero_cta_text && settings.hero_cta_url && (
              <Link
                href={settings.hero_cta_url}
                className="mt-[24px] inline-flex h-[50px] w-[230px] items-center justify-center gap-3 rounded-[12px] bg-blue text-sm font-semibold text-white shadow-[0_5px_12px_rgba(0,110,201,.18)] transition hover:-translate-y-1 hover:bg-[#005ca8]"
              >
                {settings.hero_cta_text} <span>→</span>
              </Link>
            )}
          </div>
          <ContentImage
            src={settings.hero_image_url}
            alt="Immersive concert production"
            frame={heroImageFrame}
            className="min-h-[369px] bg-cover bg-center md:rounded-r-[18px] md:rounded-bl-none"
            sizes="(max-width: 767px) 100vw, 60vw"
            loading="eager"
          />
        </section>

        <section id="services" className="container grid gap-[16px] pb-[45px] pt-[29px] md:grid-cols-2 lg:grid-cols-4">
          {siteServices.map((service) => (
            <article key={service.id} className="site-card flex min-h-[101px] items-center gap-4 rounded-[14px] border border-border bg-white px-[18px] py-[16px] shadow-[0_2px_8px_rgba(11,19,32,0.04)]">
              <div className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[12px] bg-[#edf6ff] text-blue">
                <ServiceIcon service={service} />
              </div>
              <div>
                <h2 className="text-[18px] font-semibold leading-[1.2]">{service.title}</h2>
                <p className="mt-1 text-[15px] leading-[1.35] text-secondary">{service.description}</p>
                {service.capabilities.length > 0 && (
                  <p className="mt-2 text-[12px] leading-[1.4] text-secondary">{service.capabilities.join(" · ")}</p>
                )}
              </div>
            </article>
          ))}
          {siteServices.length === 0 && (
            <p className="site-card col-span-full rounded-[14px] border border-border bg-white px-5 py-6 text-center text-secondary">
              Services will appear here when they are added in the admin panel.
            </p>
          )}
        </section>

        <section id="work" className="container home-featured-section pb-12">
          <div className="home-featured-heading mb-4 flex min-h-[36px] items-end justify-between">
            <h2 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.04em]">Featured Projects</h2>
            <Link href="/work" className="text-[16px] font-medium text-blue">View All Work →</Link>
          </div>
          <div className="grid gap-[18px] md:grid-cols-2 xl:grid-cols-4">
            {projects.slice(0, 4).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          {projects.length === 0 && (
            <p className="site-card rounded-[14px] border border-border bg-white px-5 py-6 text-center text-secondary">
              No published projects are available yet. Publish a project in Admin → Projects to show it here.
            </p>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
