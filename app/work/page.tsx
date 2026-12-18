import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WorkExplorer } from "@/components/WorkExplorer";
import { getPublishedProjects } from "@/lib/projects";

export default async function WorkPage() {
  const projects = await getPublishedProjects();
  return (
    <>
      <Header />
      <main className="pt-[20px]">
        <section className="work-container work-hero grid min-h-[252px] md:grid-cols-[31.5%_68.5%]">
          <div className="work-copy flex flex-col px-[36px] py-[24px]">
            <p className="mb-[12px] text-[13px] font-semibold uppercase tracking-[0.18em] text-secondary">Selected Work</p>
            <h1 className="text-[26px] font-normal leading-[0.98] tracking-[-0.055em] md:text-[46px]">
              <span className="block whitespace-nowrap">Immersive Experiences</span>
              <span className="block whitespace-nowrap">Brought to Life</span>
            </h1>
            <p className="mt-[12px] w-full max-w-full text-[17px] leading-[1.45] text-secondary md:w-[760px] md:max-w-none">
              A selection of our work across concerts, brand experiences, projection mapping<br />
              and technical production.
            </p>
            <span className="mt-auto block h-[5px] w-[72px] rounded-full bg-blue" />
          </div>
          <div
            className="work-intro-media relative min-h-[252px] overflow-hidden rounded-b-[16px] bg-cover bg-center md:rounded-r-[16px] md:rounded-bl-none"
            style={{ backgroundImage: "url(/assets/work-intro-url.png)" }}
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
