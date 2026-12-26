import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WorkExplorer } from "@/components/WorkExplorer";
import { connection } from "next/server";
import { getPublishedProjects } from "@/lib/projects";
import { getSiteSettings } from "@/lib/site-settings";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import {
  createBreadcrumbListJsonLd,
  createPageMetadata,
  createWebPageJsonLd
} from "@/lib/seo";

const workDescription =
  "Explore VAM's portfolio of concerts, corporate events, projection mapping and immersive multimedia experiences delivered by our creative and technical team.";

export const metadata: Metadata = createPageMetadata({
  title: "VAM Creative Multimedia & Technical Production Portfolio",
  description: workDescription,
  path: "/work"
});

export default async function WorkPage() {
  await connection();
  const projects = await getPublishedProjects();
  const settings = await getSiteSettings();
  const imageFrame = settings.content_image_frames.work_image_url;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            createWebPageJsonLd({
              path: "/work",
              name: "VAM Creative Multimedia & Technical Production Portfolio",
              description: workDescription
            }),
            createBreadcrumbListJsonLd([
              { name: "Home", path: "/" },
              { name: "Work", path: "/work" }
            ])
          ]
        }}
      />
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <PageHero
          id="work-hero"
          eyebrow={settings.work_eyebrow}
          fallbackEyebrow="SELECTED WORK"
          title={settings.work_title}
          fallbackTitle={["Experiences", "Brought to Life"]}
          description={settings.work_description}
          fallbackDescription="Discover our portfolio of concerts, corporate events and immersive installations that bring creative visions to life."
          buttonText=""
          fallbackButtonText="Explore Projects"
          buttonHref="#project-gallery"
          fallbackButtonHref="#project-gallery"
          image={settings.work_image_url}
          imageAlt="Immersive concert production"
          imageFrame={imageFrame}
        />
        <WorkExplorer projects={projects} />
      </main>
      <Footer />
    </>
  );
}
