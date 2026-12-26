import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ServiceIcon } from "@/components/ServiceIcon";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";
import { getServices } from "@/lib/services";
import { ContentImage } from "@/components/ContentImage";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import {
  createBreadcrumbListJsonLd,
  createPageMetadata,
  createWebPageJsonLd,
  organizationId,
  siteUrl
} from "@/lib/seo";

const servicesDescription =
  "Explore VAM's immersive experiences, multimedia design, content production, projection mapping, architectural visuals, concerts and technical production services.";

export const metadata: Metadata = createPageMetadata({
  title: "VAM Multimedia Design & Technical Production Services",
  description: servicesDescription,
  path: "/services"
});

function CapabilityList({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((capability) => (
        <li key={capability}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6.25" />
            <path d="m5 8 2 2 4-4" />
          </svg>
          <span>{capability}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function ServicesPage() {
  await connection();
  const [settings, siteServices] = await Promise.all([getSiteSettings(), getServices()]);
  const imageFrame = settings.content_image_frames.services_image_url;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            createWebPageJsonLd({
              path: "/services",
              name: "VAM Multimedia Design & Technical Production Services",
              description: servicesDescription
            }),
            createBreadcrumbListJsonLd([
              { name: "Home", path: "/" },
              { name: "Services", path: "/services" }
            ]),
            ...siteServices.map((service) => ({
              "@type": "Service",
              "@id": `${siteUrl}/services#service-${service.id}`,
              name: service.title,
              description: service.description,
              url: `${siteUrl}/services#service-${service.id}`,
              provider: {
                "@id": organizationId
              }
            }))
          ]
        }}
      />
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <PageHero
          id="services-hero"
          eyebrow={settings.services_eyebrow}
          fallbackEyebrow="OUR SERVICES"
          title={settings.services_title}
          fallbackTitle={["From Concept", "to Execution"]}
          description={settings.services_description}
          fallbackDescription="From creative direction and content production to projection mapping and technical execution, we deliver complete experiences."
          buttonText=""
          fallbackButtonText="Explore Services"
          buttonHref="#services-list"
          fallbackButtonHref="#services-list"
          image={settings.services_image_url}
          imageAlt="Blue-lit immersive event stage with LED screens"
          imageFrame={imageFrame}
        />

        <section id="services-list" className="services-container services-section">
          <div className="services-section-heading">
            <div>
              <h2>{settings.services_section_title}</h2>
              <span aria-hidden="true" />
            </div>
            <p>{settings.services_section_description}</p>
          </div>

          <div className="service-overview-grid">
            {siteServices.map((service, index) => (
              <article id={`service-${service.id}`} key={service.id} className="service-overview-card">
                <div className="service-overview-media">
                  <ContentImage
                    src={service.image_url}
                    alt={`${service.title} cover`}
                    frame={service.image_frame}
                    className={`service-overview-image${service.image_url ? "" : " empty"}`}
                    sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 25vw"
                  />
                </div>
                <div className="service-overview-content">
                  <div className="service-overview-heading">
                    <span className="service-overview-icon"><ServiceIcon service={service} /></span>
                    <h3 className="service-overview-title">{service.title}</h3>
                  </div>
                  <p className="service-overview-description">{service.description}</p>
                  <hr className="service-overview-divider" />
                  <div className="service-overview-capabilities">
                    <div className="service-overview-capabilities-desktop">
                      <h4>Capabilities</h4>
                      <CapabilityList items={service.capabilities} />
                    </div>
                    <details
                      className="service-overview-mobile-accordion"
                      open={index === 0}
                    >
                      <summary>
                        <span>Capabilities</span>
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="m5 7.5 5 5 5-5" />
                        </svg>
                      </summary>
                      <div className="service-overview-accordion-content">
                        <CapabilityList items={service.capabilities} />
                      </div>
                    </details>
                  </div>
                  <hr className="service-overview-divider service-overview-bottom-divider" />
                  <Link
                    href={`/services#service-${service.id}`}
                    aria-label={`Explore ${service.title} service`}
                    className="service-overview-cta"
                  >
                    <span>Explore Service</span>
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M4 16 16 4M8 4h8v8" />
                    </svg>
                  </Link>
                </div>
              </article>
            ))}
            {siteServices.length === 0 && (
              <p className="site-card services-empty-state">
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
