import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";
import type { AboutFeature } from "@/lib/site-settings";
import { ContentImage } from "@/components/ContentImage";

function FeatureIcon({ name }: { name: AboutFeature["icon"] }) {
  if (name === "layers") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  }
  if (name === "camera") {
    return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current" strokeWidth="1.7"><path d="M4.5 16.5c-1.5 1.26-2 4.5-2 4.5s3.24-.5 4.5-2"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/><circle cx="15" cy="7" r="1.5"/></svg>;
}

export default async function AboutPage() {
  await connection();
  const settings = await getSiteSettings();
  const stats = Array.isArray(settings.about_stats) ? settings.about_stats as [string, string][] : [];
  const configuredFeatures = Array.isArray(settings.about_features) ? settings.about_features as AboutFeature[] : [];
  const storyImageUrl = settings.about_story_image_url || settings.about_image_url;
  const heroImageFrame = settings.content_image_frames.about_image_url;
  const storyImageFrame = settings.content_image_frames.about_story_image_url;
  return (
    <>
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <section
          className="about-container about-hero grid min-h-[252px] md:grid-cols-[31.5%_68.5%]"
        >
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
          <ContentImage
            src={settings.about_image_url}
            alt="Immersive blue event stage with LED screens and audience"
            frame={heroImageFrame}
            className="about-intro-media min-h-[252px] rounded-b-[16px] bg-cover bg-center md:rounded-r-[16px] md:rounded-bl-none"
            sizes="(max-width: 767px) 100vw, 60vw"
            loading="eager"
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
          <ContentImage
            src={storyImageUrl}
            alt="Live event stage and production setup"
            frame={storyImageFrame}
            className="about-story-image"
            sizes="(max-width: 767px) 100vw, 50vw"
          />
        </section>

        <section className="about-container about-features">
          {configuredFeatures.map((feature) => (
            <article key={feature.title} className="site-card about-feature-card">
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
              <ContentImage
                src={feature.image}
                alt={feature.alt}
                frame={feature.image_frame}
                className="about-feature-image"
                sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 20vw"
              />
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
