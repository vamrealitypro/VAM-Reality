import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WorkExplorer } from "@/components/WorkExplorer";
import { connection } from "next/server";
import { getPublishedProjects } from "@/lib/projects";
import { getSiteSettings } from "@/lib/site-settings";
import { ContentImage } from "@/components/ContentImage";

export default async function WorkPage() {
  await connection();
  const projects = await getPublishedProjects();
  const settings = await getSiteSettings();
  const imageFrame = settings.content_image_frames.work_image_url;
  return (
    <>
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <section
          className="work-container work-hero grid min-h-[252px] md:grid-cols-[31.5%_68.5%]"
        >
          <div className="work-copy flex flex-col px-[36px] py-[24px]">
            <p className="hero-eyebrow mb-[12px] font-semibold uppercase tracking-[0.18em] text-secondary">{settings.work_eyebrow}</p>
            <h1 className="hero-title font-normal leading-[0.98] tracking-[-0.055em]">
              <span className="block">{settings.work_title}</span>
            </h1>
            <p className="hero-description mt-[12px] w-full max-w-full leading-[1.45] text-secondary md:w-[760px] md:max-w-none">
              {settings.work_description}
            </p>
            <span className="mt-auto block h-[5px] w-[72px] rounded-full bg-blue" />
          </div>
          <ContentImage
            src={settings.work_image_url}
            alt="Immersive concert production"
            frame={imageFrame}
            className="work-intro-media min-h-[252px] rounded-b-[16px] bg-cover bg-center md:rounded-r-[16px] md:rounded-bl-none"
            sizes="(max-width: 767px) 100vw, 60vw"
            loading="eager"
          />
        </section>
        <WorkExplorer projects={projects} />
      </main>
      <Footer />
    </>
  );
}
