import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ContactForm } from "@/components/ContactForm";
import { contactConfig } from "@/lib/contact";

function ContactIcon({ name }: { name: "email" | "phone" | "booking" }) {
  if (name === "email") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  }
  if (name === "phone") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3.5 11 8 8.8 9.8a15 15 0 0 0 5.4 5.4L16 13l4.5 2.5-.8 4.2c-.2.8-.9 1.3-1.7 1.3A16 16 0 0 1 3 5.9c0-.8.5-1.5 1.3-1.7l4.2-.7Z"/></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 14h3M8 17h6"/></svg>;
}

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="contact-main">
        <section className="contact-container contact-hero">
          <div className="contact-hero-copy">
            <p className="hero-eyebrow">GET IN TOUCH</p>
            <h1 className="hero-title">Let&apos;s create an immersive<br />experience together.</h1>
            <p className="hero-description">
              VAM is a multimedia design and execution studio creating immersive<br />
              digital experiences, concerts, projection mapping and technical production.
            </p>
          </div>
          <div
            className="contact-hero-media"
            role="img"
            aria-label="Immersive live-event stage with blue LED visuals and audience"
            style={{ backgroundImage: "url(/assets/hero.jpg)" }}
          />
        </section>

        <section className="contact-container contact-layout">
          <div className="contact-form-card">
            <h2>Start a Project</h2>
            <p>Tell us about your idea, and our team will get back to you shortly.</p>
            <ContactForm />
          </div>

          <aside className="contact-side">
            <section className="contact-details-card" aria-labelledby="contact-details-title">
              <h2 id="contact-details-title">Get in Touch</h2>
              <p>Have a question, a collaboration idea, or a project in mind?<br />Reach out — we&apos;d love to hear from you.</p>
              <div className="contact-details-list">
                <a href={`mailto:${contactConfig.email}`} className="contact-detail-row">
                  <span className="contact-detail-icon"><ContactIcon name="email" /></span>
                  <span><small>Email</small><strong>{contactConfig.email}</strong></span>
                </a>
                <a href={`tel:${contactConfig.phone.replace(/[^\d+]/g, "")}`} className="contact-detail-row">
                  <span className="contact-detail-icon"><ContactIcon name="phone" /></span>
                  <span><small>Phone</small><strong>{contactConfig.phone}</strong></span>
                </a>
                <a href={`mailto:${contactConfig.bookingEmail}`} className="contact-detail-row">
                  <span className="contact-detail-icon"><ContactIcon name="booking" /></span>
                  <span><small>Booking &amp; Projects</small><strong>{contactConfig.bookingEmail}</strong></span>
                </a>
              </div>
            </section>

            <section className="contact-hours-card" aria-labelledby="contact-hours-title">
              <div>
                <span className="contact-hours-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>
                <h2 id="contact-hours-title">Studio</h2>
                <p>{contactConfig.studio.addressLine1}<br />{contactConfig.studio.addressLine2}<br />{contactConfig.studio.country}</p>
              </div>
              <div>
                <span className="contact-hours-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg></span>
                <h2>Business Hours</h2>
                <p>{contactConfig.hours.days}<br />{contactConfig.hours.time}</p>
              </div>
            </section>
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}
