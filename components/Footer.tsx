import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import { getServices } from "@/lib/services";
import { CookiePreferencesLink } from "@/components/CookiePreferencesLink";

type SocialPlatform = "instagram" | "linkedin" | "x";

type SocialLink = {
  label: string;
  href: string;
  platform: SocialPlatform;
};

function getSocialUrl(socialLinks: unknown, key: string): string | null {
  if (!socialLinks || typeof socialLinks !== "object") return null;

  const value = Reflect.get(socialLinks, key);
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === "instagram") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" focusable="false">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (platform === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M5.2 8.6H2V22h3.2V8.6ZM3.6 2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM22 14.3c0-4-2.1-5.9-4.9-5.9-2.3 0-3.3 1.3-3.9 2.2V8.6H10V22h3.2v-6.6c0-1.7.3-3.4 2.5-3.4s2.2 2 2.2 3.5V22H22v-7.7Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M18.9 1.2h3.7l-8.1 9.2L24 22.9h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9 6.1-6.9ZM17.6 20.6h2L6.5 3.3h-2l13.1 17.3Z" />
    </svg>
  );
}

export async function Footer() {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()]);
  const socialLinks = [
    { label: "Instagram", platform: "instagram", href: getSocialUrl(settings.social_links, "instagram") },
    { label: "LinkedIn", platform: "linkedin", href: getSocialUrl(settings.social_links, "linkedin") },
    { label: "X", platform: "x", href: getSocialUrl(settings.social_links, "x") }
  ] satisfies Array<Omit<SocialLink, "href"> & { href: string | null }>;
  const navigationLabels = settings.navigation_labels;
  const email = typeof settings.contact_email === "string" ? settings.contact_email.trim() : "";
  const phone = typeof settings.contact_phone === "string" ? settings.contact_phone.trim() : "";
  const phoneHref = phone.replace(/[^\d+]/g, "");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <div className="site-footer-main">
          <div className="site-footer-brand">
            <Link href="/" className="site-footer-logo" aria-label="VAM home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/vam-logo-white.svg" alt="VAM" />
            </Link>
            <p>Multimedia design &amp; execution studio.</p>
            <nav className="site-footer-socials" aria-label="Social media">
              {socialLinks.map((link) => (
                link.href ? (
                  <a
                    key={link.platform}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow VAM on ${link.label} (opens in a new tab)`}
                    data-social={link.platform}
                    data-tooltip={link.label}
                  >
                    <SocialIcon platform={link.platform} />
                  </a>
                ) : (
                  <span
                    key={link.platform}
                    className="site-footer-social-unconfigured"
                    aria-label={`${link.label} profile URL not configured`}
                    data-social={link.platform}
                    data-tooltip={`${link.label} URL not set`}
                  >
                    <SocialIcon platform={link.platform} />
                  </span>
                )
              ))}
            </nav>
          </div>

          <nav className="site-footer-navigation" aria-label="Footer navigation">
            <h2 className="site-footer-heading">Explore</h2>
            <ul>
              <li><Link href="/work">{navigationLabels.work}</Link></li>
              <li><Link href="/services">{navigationLabels.services}</Link></li>
              <li><Link href="/about">{navigationLabels.about}</Link></li>
              <li><Link href="/contact">{navigationLabels.contact}</Link></li>
            </ul>
          </nav>

          <nav className="site-footer-navigation site-footer-expertise" aria-label="Service expertise">
            <h2 className="site-footer-heading">Expertise</h2>
            <ul>
              {services.map((service) => (
                <li key={service.id}>
                  <Link href={`/services#service-${service.id}`}>{service.title}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer-contact">
            <h2 className="site-footer-heading">Let&apos;s Talk</h2>
            <div className="site-footer-contact-links">
              {email && <a href={`mailto:${email}`}>{email}</a>}
              {phone && <a href={`tel:${phoneHref}`}>{phone}</a>}
            </div>
            <Link href="/contact#project-inquiry" className="site-footer-project-link">
              <span>Start a Project</span>
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 16 16 4M8 4h8v8" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="site-footer-bottom">
          <p>© 2019–{currentYear} VAM Reality. All rights reserved.</p>
          <CookiePreferencesLink />
        </div>
      </div>
    </footer>
  );
}
