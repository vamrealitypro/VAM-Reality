import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const stats = [
  ["10+", "YEARS OF EXPERIENCE"],
  ["500+", "PROJECTS DELIVERED"],
  ["50+", "GLOBAL BRANDS"],
  ["20+", "MARKETS"]
] as const;

const features = [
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

function FeatureIcon({ name }: { name: (typeof features)[number]["icon"] }) {
  if (name === "layers") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  }
  if (name === "camera") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="M14 5c4-4 7-2 7-2s2 3-2 7l-7 7-5-5 7-7Z"/><path d="M9 12H5l-2 4 4 2 4-2M12 15v4l-4 2-2-4"/></svg>;
}

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="pt-[20px]">
        <section className="about-container about-hero grid min-h-[252px] md:grid-cols-[31.5%_68.5%]">
          <div className="about-copy flex flex-col px-[40px] py-[24px]">
            <p className="mb-[12px] text-[13px] font-semibold uppercase tracking-[0.18em] text-secondary">ABOUT VAM</p>
            <h1 className="text-[26px] font-normal leading-[1.02] tracking-[-0.055em] md:text-[46px]">
              <span className="block whitespace-nowrap">A Multimedia Design and</span>
              <span className="block whitespace-nowrap">Execution Studio</span>
            </h1>
            <p className="mt-[12px] w-full max-w-full text-[17px] leading-[1.45] text-secondary md:w-[760px] md:max-w-none">
              Creating immersive digital experiences, concerts, projection mapping<br />
              and technical production for world-class brands and live events.
            </p>
            <span className="mt-auto block h-[5px] w-[72px] rounded-full bg-blue" />
          </div>
          <div
            className="about-intro-media relative min-h-[252px] overflow-hidden rounded-b-[16px] bg-cover bg-center md:rounded-r-[16px] md:rounded-bl-none"
            style={{ backgroundImage: "url(/assets/hero.jpg)" }}
            role="img"
            aria-label="Immersive blue event stage with LED screens and audience"
          />
        </section>

        <section className="about-container about-story">
          <div className="about-story-copy">
            <p className="about-eyebrow">OUR STORY</p>
            <h2>About VAM Studio</h2>
            <p>
              VAM is a multimedia design and execution studio that brings ideas to life
              through the fusion of creativity, technology and production excellence.
            </p>
            <p>
              From large-scale concerts and brand experiences to immersive installations
              and projection mapping, we design, build and deliver end-to-end experiences
              that move people and amplify stories.
            </p>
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
          {features.map((feature) => (
            <article key={feature.title} className="about-feature-card">
              <div className="about-feature-copy">
                <div className="about-feature-title">
                  <span><FeatureIcon name={feature.icon} /></span>
                  <h2>{feature.title}</h2>
                </div>
                <p>
                  {feature.description.map((line) => (
                    <span key={line}>{line}<br /></span>
                  ))}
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
