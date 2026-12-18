import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/site-settings";

const services = [
  {
    title: "Creative Concepts",
    description: ["Original creative and experience design", "that shapes engaging, immersive and", "memorable live and brand experiences."],
    image: "/assets/project-1.jpg",
    alt: "Live show creative direction in front of vivid stage screens",
    icon: "bulb"
  },
  {
    title: "Content Production",
    description: ["High-impact visual content for stages,", "LED, and immersive environments —", "from motion design and 3D to show", "content and event media."],
    image: "/assets/project-3.jpg",
    alt: "Immersive visual production in a blue projection environment",
    icon: "layers"
  },
  {
    title: "Technical Production",
    description: ["Full-scale technical design and execution,", "including staging, lighting, LED, audio,", "rigging and show control for flawlessly", "delivered experiences."],
    image: "/assets/project-4.jpg",
    alt: "Professional live event stage lighting and production rig",
    icon: "controls"
  },
  {
    title: "Projections",
    description: ["Large-scale projection mapping and", "architectural media that transform", "buildings and spaces into immersive", "storytelling canvases."],
    image: "/assets/project-2.jpg",
    alt: "Historic architecture illuminated by blue projection mapping",
    icon: "projector"
  }
] as const;

function ServiceIcon({ name }: { name: (typeof services)[number]["icon"] }) {
  if (name === "bulb") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="M9 18h6M10 22h4"/><path d="M8.5 14.5A7 7 0 1 1 15.5 14.5c-.9.7-1.5 1.7-1.5 2.5h-4c0-.8-.6-1.8-1.5-2.5Z"/></svg>;
  }
  if (name === "layers") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  }
  if (name === "controls") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M8 4v6M16 14v6"/></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><rect x="3" y="5" width="14" height="10" rx="2"/><path d="m17 9 4-2v6l-4-2M7 19l3-4M13 19l-3-4"/></svg>;
}

export default async function ServicesPage() {
  const settings = await getSiteSettings();
  type ServiceCard = { title: string; description: string[]; image: string; alt: string; icon: "bulb" | "layers" | "controls" | "projector" };
  let siteServices: ServiceCard[] = services.map((service) => ({
    title: service.title,
    description: [...service.description],
    image: service.image,
    alt: service.alt,
    icon: service.icon
  })) as ServiceCard[];
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await createClient();
    const { data } = await supabase.from("services").select("title,description,capabilities,image_url").order("created_at");
    if (data?.length) {
      siteServices = data.map((service: { title: string; description: string | null; image_url: string | null }, index) => ({
        title: service.title,
        description: (service.description || "").split(/\n|(?<=\.)\s+/).filter(Boolean).slice(0, 4),
        image: service.image_url || services[index % services.length].image,
        alt: service.title,
        icon: (["bulb","layers","controls","projector"] as const)[index % 4]
      })) as ServiceCard[];
    }
  }
  return (
    <>
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <section className="services-container services-hero grid min-h-[263px] md:grid-cols-[31.5%_68.5%]">
          <div className="services-copy flex flex-col px-[40px] py-[24px]">
            <p className="hero-eyebrow mb-[12px] font-semibold uppercase tracking-[0.18em] text-secondary">{settings.services_eyebrow}</p>
            <h1 className="hero-title font-normal leading-[1.02] tracking-[-0.055em]">
              <span className="block">{settings.services_title}</span>
            </h1>
            <p className="hero-description mt-[12px] w-full max-w-full leading-[1.45] text-secondary md:w-[760px] md:max-w-none">
              {settings.services_description}
            </p>
            <span className="mt-auto block h-[5px] w-[72px] rounded-full bg-blue" />
          </div>
          <div
            className="services-intro-media relative min-h-[263px] overflow-hidden rounded-b-[16px] bg-cover bg-center md:rounded-r-[16px] md:rounded-bl-none"
            style={{ backgroundImage: `url(${settings.services_image_url || "/assets/work-intro-url.png"})` }}
            role="img"
            aria-label="Blue-lit immersive event stage with LED screens"
          />
        </section>

        <section className="services-container services-section">
          <div className="services-section-heading">
            <div>
              <h2>{settings.services_section_title}</h2>
              <span aria-hidden="true" />
            </div>
            <p>{settings.services_section_description}</p>
          </div>

          <div className="services-grid">
            {siteServices.map((service) => (
              <article key={service.title} className="service-card">
                <div
                  className="service-card-image"
                  style={{ backgroundImage: `url(${service.image})` }}
                  role="img"
                  aria-label={service.alt}
                />
                <div className="service-card-content">
                  <div className="service-card-title">
                    <span className="service-card-icon"><ServiceIcon name={service.icon} /></span>
                    <h3>{service.title}</h3>
                  </div>
                  <p>
                    {service.description.map((line) => (
                      <span key={line}>{line}<br /></span>
                    ))}
                  </p>
                  <Link
                    href="/contact"
                    aria-label={`Start a project about ${service.title}`}
                    className="service-card-arrow"
                  >
                    →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
