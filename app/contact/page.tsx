import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ContactForm } from "@/components/ContactForm";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import {
  createBreadcrumbListJsonLd,
  createPageMetadata,
  createWebPageJsonLd
} from "@/lib/seo";

const contactTitle = "Contact VAM Reality | Start Your Next Project";
const contactDescription =
  "Get in touch with VAM Reality to discuss your next event, creative production or immersive digital experience.";

export const metadata: Metadata = createPageMetadata({
  title: contactTitle,
  description: contactDescription,
  path: "/contact"
});

function ContactIcon({ name }: { name: "email" | "phone" | "booking" }) {
  if (name === "email") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  }
  if (name === "phone") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3.5 11 8 8.8 9.8a15 15 0 0 0 5.4 5.4L16 13l4.5 2.5-.8 4.2c-.2.8-.9 1.3-1.7 1.3A16 16 0 0 1 3 5.9c0-.8.5-1.5 1.3-1.7l4.2-.7Z"/></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 14h3M8 17h6"/></svg>;
}

export default async function ContactPage() {
  await connection();
  const settings = await getSiteSettings();
  const imageFrame = settings.content_image_frames.contact_image_url;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            createWebPageJsonLd({
              path: "/contact",
              name: contactTitle,
              description: contactDescription
            }),
            createBreadcrumbListJsonLd([
              { name: "Home", path: "/" },
              { name: "Contact", path: "/contact" }
            ])
          ]
        }}
      />
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="contact-main">
        <PageHero
          id="contact-hero"
          eyebrow={settings.contact_eyebrow}
          fallbackEyebrow="GET IN TOUCH"
          title={settings.contact_title.replace(/[‘’]/g, "'")}
          fallbackTitle={["Let's Create", "Together"]}
          description={settings.contact_description}
          fallbackDescription="Have a project in mind? Share your vision with our team and let’s create an extraordinary experience together."
          buttonText=""
          fallbackButtonText="Start a Project"
          buttonHref="#project-inquiry"
          fallbackButtonHref="#project-inquiry"
          image={settings.contact_image_url}
          imageAlt="Immersive live-event stage with blue LED visuals and audience"
          imageFrame={imageFrame}
          sizes="(max-width: 767px) 100vw, 60vw"
        />

        <section className="contact-container contact-layout">
          <div id="project-inquiry" className="site-card contact-form-card">
            <h2>Start a Project</h2>
            <p>Tell us about your idea, and our team will get back to you shortly.</p>
            <ContactForm />
          </div>

          <aside className="contact-side">
            <section className="site-card contact-details-card" aria-labelledby="contact-details-title">
              <h2 id="contact-details-title">Get in Touch</h2>
              <p>Have a question, a collaboration idea, or a project in mind?<br />Reach out. We&apos;d love to hear from you.</p>
              <div className="contact-details-list">
                {settings.contact_email && <a href={`mailto:${settings.contact_email}`} className="contact-detail-row">
                  <span className="contact-detail-icon"><ContactIcon name="email" /></span>
                  <span><small>Email</small><strong>{settings.contact_email}</strong></span>
                </a>}
                {settings.contact_phone && <a href={`tel:${String(settings.contact_phone).replace(/[^\d+]/g, "")}`} className="contact-detail-row">
                  <span className="contact-detail-icon"><ContactIcon name="phone" /></span>
                  <span><small>Phone</small><strong>{settings.contact_phone}</strong></span>
                </a>}
                {settings.booking_email && <a href={`mailto:${settings.booking_email}`} className="contact-detail-row">
                  <span className="contact-detail-icon"><ContactIcon name="booking" /></span>
                  <span><small>Booking &amp; Projects</small><strong>{settings.booking_email}</strong></span>
                </a>}
              </div>
            </section>

            {(settings.address_line1 || settings.address_line2 || settings.country || settings.hours_days || settings.hours_time) && (
              <section className="site-card contact-hours-card" aria-label="Studio location and business hours">
                {(settings.address_line1 || settings.address_line2 || settings.country) && (
                  <div>
                    <span className="contact-hours-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>
                    <h2 id="contact-hours-title">Studio</h2>
                    <p style={{ whiteSpace: "pre-line" }}>{[settings.address_line1, settings.address_line2, settings.country].filter(Boolean).join("\n")}</p>
                  </div>
                )}
                {(settings.hours_days || settings.hours_time) && (
                  <div>
                    <span className="contact-hours-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg></span>
                    <h2>Business Hours</h2>
                    <p style={{ whiteSpace: "pre-line" }}>{[settings.hours_days, settings.hours_time].filter(Boolean).join("\n")}</p>
                  </div>
                )}
              </section>
            )}
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}
