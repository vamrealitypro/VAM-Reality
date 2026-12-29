import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";
import type { AboutFeature } from "@/lib/site-settings";
import { ContentImage } from "@/components/ContentImage";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import {
  createBreadcrumbListJsonLd,
  createPageMetadata,
  createWebPageJsonLd
} from "@/lib/seo";

const aboutTitle = "About VAM Reality | Our Studio and Creative Approach";
const aboutDescription =
  "Get to know VAM Reality, a multimedia design and execution studio bringing creative ideas to life through design and technology.";

export const metadata: Metadata = createPageMetadata({
  title: aboutTitle,
  description: aboutDescription,
  path: "/about"
});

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
  const storyTitle = settings.about_story_title || "Driven by Creativity. Powered by Technology.";
  const storyTitleBreak = storyTitle.indexOf(". ");
  const storyTitleLines = storyTitleBreak >= 0
    ? [storyTitle.slice(0, storyTitleBreak + 1), storyTitle.slice(storyTitleBreak + 2)]
    : [storyTitle];
  const storyBody = typeof settings.about_story_body === "string" ? settings.about_story_body : "";
  const [storyIntroduction = "", ...storyDetails] = storyBody.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            createWebPageJsonLd({
              path: "/about",
              name: aboutTitle,
              description: aboutDescription
            }),
            createBreadcrumbListJsonLd([
              { name: "Home", path: "/" },
              { name: "About", path: "/about" }
            ])
          ]
        }}
      />
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <PageHero
          id="about-hero"
          eyebrow={settings.about_eyebrow}
          fallbackEyebrow="ABOUT VAM"
          title={settings.about_title}
          fallbackTitle={["Behind the", "Experience"]}
          description={settings.about_description}
          fallbackDescription="Meet the creative minds and technical experts who transform ambitious ideas into unforgettable live experiences."
          buttonText=""
          fallbackButtonText="Discover Our Story"
          buttonHref="#our-story"
          fallbackButtonHref="#our-story"
          image={settings.about_image_url}
          imageAlt="Immersive blue event stage with LED screens and audience"
          imageFrame={heroImageFrame}
        />

        <section id="our-story" className="about-container about-story">
          <div className="about-story-copy">
            <p className="about-eyebrow"><span>OUR STORY</span></p>
            <h2>{storyTitleLines.map((line, index) => <span key={line}>{line}{index < storyTitleLines.length - 1 ? " " : null}</span>)}</h2>
            <p className="about-story-intro">{storyIntroduction}</p>
            {storyDetails.length > 0 && (
              <details className="about-story-details">
                <summary>More about VAM</summary>
                <p>{storyDetails.join("\n\n")}</p>
              </details>
            )}
            <hr className="about-story-divider" />
            <div className="about-stats">
              {stats.map(([number, label]) => (
                <div key={label}>
                  <strong>{number}</strong>
                  <span>{label.toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase())}</span>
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
            <article key={feature.title} className="about-feature-card">
              <Link
                href="/services"
                className="about-feature-image-link"
                aria-label={`Explore ${feature.title}`}
              >
                <ContentImage
                  src={feature.image}
                  alt={feature.alt}
                  frame={feature.image_frame}
                  className="about-feature-image"
                  sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 33vw"
                />
              </Link>
              <div className="about-feature-copy">
                <Link
                  href="/services"
                  className="about-feature-title"
                  aria-label={`Explore ${feature.title}`}
                >
                  <span><FeatureIcon name={feature.icon} /></span>
                  <h2>{feature.title}</h2>
                  <svg className="about-feature-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M7 17 17 7M7 7h10v10" />
                  </svg>
                </Link>
                <p>
                  {Array.isArray(feature.description)
                    ? feature.description.map((line) => <span key={line}>{line}<br /></span>)
                    : feature.description}
                </p>
                <div className="about-feature-divider" aria-hidden="true" />
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
