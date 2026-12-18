import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectCard";
import { getProjectBySlug, getPublishedProjects } from "@/lib/projects";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const projects = await getPublishedProjects();
  const related = projects.filter((item) => item.id !== project.id).slice(0, 3);

  return (
    <>
      <Header />
      <main>
        <section className="container py-8">
          <Link href="/work" className="text-sm font-medium text-blue">← Back to Work</Link>
          <h1 className="mt-6 text-4xl font-medium tracking-[-0.04em] md:text-6xl">{project.title}</h1>
          <div
            className="mt-8 h-[360px] rounded-[18px] bg-cover bg-center md:h-[520px]"
            style={{ backgroundImage: `url(${project.cover_url})` }}
            role="img"
            aria-label={project.title}
          />
          <div className="grid gap-10 py-10 md:grid-cols-[2fr_1fr]">
            <div>
              <h2 className="text-2xl font-semibold">Project overview</h2>
              <p className="mt-4 max-w-3xl text-base leading-7 text-secondary">{project.description}</p>
            </div>
            <dl className="grid grid-cols-2 gap-5 rounded-[14px] border border-border bg-white p-6 text-sm">
              <div><dt className="text-secondary">Client</dt><dd className="mt-1 font-semibold">{project.client}</dd></div>
              <div><dt className="text-secondary">Year</dt><dd className="mt-1 font-semibold">{project.year}</dd></div>
              <div><dt className="text-secondary">Category</dt><dd className="mt-1 font-semibold">{project.category}</dd></div>
              <div><dt className="text-secondary">Services</dt><dd className="mt-1 font-semibold">Creative &amp; Technical</dd></div>
            </dl>
          </div>
          {project.gallery_urls.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {project.gallery_urls.map((url, index) => (
                <div key={url} className="h-[280px] rounded-[14px] bg-cover bg-center" style={{ backgroundImage: `url(${url})` }} aria-label={`Gallery image ${index + 1}`} />
              ))}
            </div>
          )}
        </section>
        <section className="container pb-16">
          <h2 className="mb-5 text-2xl font-semibold">Related projects</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {related.map((item) => <ProjectCard key={item.id} project={item} />)}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
