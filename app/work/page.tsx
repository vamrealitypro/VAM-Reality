import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WorkExplorer } from "@/components/WorkExplorer";
import { connection } from "next/server";
import { getPublishedProjects } from "@/lib/projects";
import { getSiteSettings } from "@/lib/site-settings";

export default async function WorkPage() {
  await connection();
  const projects = await getPublishedProjects();
  const settings = await getSiteSettings();
  return (
    <>
      <Header navigationLabels={settings.navigation_labels as Record<string, string>} />
      <main className="pt-[20px]">
        <section className="work-container work-hero grid min-h-[252px] md:grid-cols-[31.5%_68.5%]">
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
          <div
            className="work-intro-media relative min-h-[252px] overflow-hidden rounded-b-[16px] bg-cover bg-center md:rounded-r-[16px] md:rounded-bl-none"
            style={settings.work_image_url ? { backgroundImage: `url(${settings.work_image_url})` } : undefined}
            role="img"
            aria-label="Immersive concert production"
          />
        </section>
        <WorkExplorer projects={projects} />
      </main>
      <Footer />
    </>
  );
}
