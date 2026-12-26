import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectCard";
import { ServiceIcon } from "@/components/ServiceIcon";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";
import { getFeaturedProjects } from "@/lib/projects";
import { getServices } from "@/lib/services";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import {
  createPageMetadata,
  createWebPageJsonLd
} from "@/lib/seo";

const homeDescription =
  "VAM is a multimedia design and execution studio creating immersive digital experiences, concerts, projection mapping, content production and technical production.";

export const metadata = createPageMetadata({
  title: "VAM — Multimedia Design & Execution Studio",
  description: homeDescription,
  path: "/"
});

const homeServiceArtwork: Partial<Record<string, { src: string; alt: string }>> = {
  "Creative Concepts": {
    src: "/images/services/creative-concepts.png",
    alt: ""
  },
  "Content Production": {
    src: "/images/services/content-production.png",
    alt: ""
  },
  "Technical Production": {
    src: "/images/services/technical-production.png",
    alt: ""
  },
  Projections: {
    src: "/images/services/projections.png",
    alt: ""
  }
};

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
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            createWebPageJsonLd({
              path: "/",
              name: "VAM — Multimedia Design & Execution Studio",
              description: homeDescription
            })
          ]
        }}
      />
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <PageHero
          id="home-hero"
          eyebrow={settings.hero_eyebrow}
          fallbackEyebrow="MULTIMEDIA DESIGN & EXECUTION STUDIO"
          title={settings.hero_headline}
          fallbackTitle={["Crafting Digital", "Memories"]}
          description={settings.hero_description}
          fallbackDescription="We create immersive digital experiences through multimedia design, projection mapping and live event production."
          buttonText={settings.hero_cta_text}
          fallbackButtonText="View Our Work"
          buttonHref={settings.hero_cta_url}
          fallbackButtonHref="/work"
          image={settings.hero_image_url}
          imageAlt="Immersive concert production"
          imageFrame={heroImageFrame}
        />

        <section id="services" className="container home-service-grid">
          {siteServices.map((service) => {
            const artwork = homeServiceArtwork[service.title];
            return (
              <Link
                key={service.id}
                href={`/services#service-${service.id}`}
                className="home-service-card"
              >
                <span className="home-service-card-top">
                  <span className="home-service-icon">
                    {artwork ? (
                      <Image
                        src={artwork.src}
                        alt={artwork.alt}
                        width={256}
                        height={256}
                        sizes="(max-width: 767px) 68px, 100px"
                      />
                    ) : (
                      <ServiceIcon service={service} />
                    )}
                  </span>
                  <svg className="home-service-arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M4 16 16 4M8 4h8v8" />
                  </svg>
                </span>
                <span className="home-service-copy">
                  <h2 className="home-service-title">{service.title}</h2>
                  <p className="home-service-description">{service.description}</p>
                </span>
              </Link>
            );
          })}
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
          <div className="project-card-grid">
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
