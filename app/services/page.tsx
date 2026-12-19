import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ServiceIcon } from "@/components/ServiceIcon";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";
import { getServices } from "@/lib/services";

export default async function ServicesPage() {
  await connection();
  const [settings, siteServices] = await Promise.all([getSiteSettings(), getServices()]);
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
            style={settings.services_image_url ? { backgroundImage: `url(${settings.services_image_url})` } : undefined}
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
              <article key={service.id} className="service-card">
                <div
                  className={`service-card-image${service.image_url ? "" : " empty"}`}
                  style={service.image_url ? { backgroundImage: `url(${service.image_url})` } : undefined}
                  role={service.image_url ? "img" : undefined}
                  aria-label={service.image_url ? `${service.title} cover` : undefined}
                />
                <div className="service-card-content">
                  <div className="service-card-title">
                    <span className="service-card-icon"><ServiceIcon service={service} /></span>
                    <h3>{service.title}</h3>
                  </div>
                  <p>{service.description}</p>
                  {service.capabilities.length > 0 && (
                    <ul className="service-card-capabilities">
                      {service.capabilities.map((capability) => <li key={capability}>{capability}</li>)}
                    </ul>
                  )}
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
            {siteServices.length === 0 && (
              <p className="services-empty-state">
                Services will appear here when they are added in the admin panel.
              </p>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
