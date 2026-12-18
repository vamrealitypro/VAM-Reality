import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSiteSettings } from "@/lib/site-settings";

const stats = [
  ["10+", "YEARS OF EXPERIENCE"],
  ["500+", "PROJECTS DELIVERED"],
  ["50+", "GLOBAL BRANDS"],
  ["20+", "MARKETS"]
] as const;

const aboutFeatures = [
  {
    title: "One Stop Shop",
    description: ["A fully integrated partner — from", "creative design and content to", "production, technology and", "on-site execution."],
    image: "/assets/project-3.jpg",
    alt: "Blue immersive installation with illuminated frames",
    icon: "layers"
  },
  {
    title: "Remote Production",
    description: ["Flexible, high-quality, and", "collaborative production from", "anywhere, connecting creative", "teams, talent and events in real time."],
    image: "/assets/project-4.jpg",
    alt: "Live event stage with lighting and audience",
    icon: "camera"
  },
  {
    title: "Leading Edge Projects",
    description: ["Pushing the boundaries of", "immersive experiences with", "innovative technology, bold creative", "and flawless execution."],
    image: "/assets/project-2.jpg",
    alt: "Historic venue illuminated with blue projection mapping",
    icon: "rocket"
  }
] as const;

function FeatureIcon({ name }: { name: (typeof aboutFeatures)[number]["icon"] }) {
  if (name === "layers") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  }
  if (name === "camera") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="M14 5c4-4 7-2 7-2s2 3-2 7l-7 7-5-5 7-7Z"/><path d="M9 12H5l-2 4 4 2 4-2M12 15v4l-4 2-2-4"/></svg>;
}

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const stats = (settings.about_stats as unknown as [string,string][]).length ? settings.about_stats as unknown as [string,string][] : [
    ["10+", "YEARS OF EXPERIENCE"],["500+", "PROJECTS DELIVERED"],["50+", "GLOBAL BRANDS"],["20+", "MARKETS"]
  ];
  const configuredFeatures = (settings.about_features as unknown as typeof aboutFeatures) ?? aboutFeatures;
  return (
    <>
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <section className="about-container about-hero grid min-h-[252px] md:grid-cols-[31.5%_68.5%]">
          <div className="about-copy flex flex-col px-[40px] py-[24px]">
            <p className="hero-eyebrow mb-[12px] font-semibold uppercase tracking-[0.18em] text-secondary">{settings.about_eyebrow}</p>
            <h1 className="hero-title font-normal leading-[1.02] tracking-[-0.055em]">
              <span className="block">{settings.about_title}</span>
            </h1>
            <p className="hero-description mt-[12px] w-full max-w-full leading-[1.45] text-secondary md:w-[760px] md:max-w-none">
              {settings.about_description}
            </p>
            <span className="mt-auto block h-[5px] w-[72px] rounded-full bg-blue" />
          </div>
          <div
            className="about-intro-media relative min-h-[252px] overflow-hidden rounded-b-[16px] bg-cover bg-center md:rounded-r-[16px] md:rounded-bl-none"
            style={{ backgroundImage: `url(${settings.about_image_url || "/assets/hero.jpg"})` }}
            role="img"
            aria-label="Immersive blue event stage with LED screens and audience"
          />
        </section>

        <section className="about-container about-story">
          <div className="about-story-copy">
            <p className="about-eyebrow">OUR STORY</p>
            <h2>{settings.about_story_title}</h2>
            <p>{settings.about_story_body}</p>
            <div className="about-stats">
              {stats.map(([number, label]) => (
                <div key={label}>
                  <strong>{number}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div
            className="about-story-image"
            role="img"
            aria-label="Live event stage and production setup"
            style={{ backgroundImage: "url(/assets/hero.jpg)" }}
          />
        </section>

        <section className="about-container about-features">
          {configuredFeatures.map((feature) => (
            <article key={feature.title} className="about-feature-card">
              <div className="about-feature-copy">
                <div className="about-feature-title">
                  <span><FeatureIcon name={feature.icon} /></span>
                  <h2>{feature.title}</h2>
                </div>
                <p>
                  {Array.isArray(feature.description)
                    ? feature.description.map((line) => <span key={line}>{line}<br /></span>)
                    : feature.description}
                </p>
                <Link href="/services">Learn More →</Link>
              </div>
              <div
                className="about-feature-image"
                role="img"
                aria-label={feature.alt}
                style={{ backgroundImage: `url(${feature.image})` }}
              />
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
