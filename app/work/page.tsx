import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WorkExplorer } from "@/components/WorkExplorer";
import { connection } from "next/server";
import { getPublishedProjects } from "@/lib/projects";
import { getSiteSettings } from "@/lib/site-settings";
import { PageHero } from "@/components/PageHero";

export default async function WorkPage() {
  await connection();
  const projects = await getPublishedProjects();
  const settings = await getSiteSettings();
  const imageFrame = settings.content_image_frames.work_image_url;
  return (
    <>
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
