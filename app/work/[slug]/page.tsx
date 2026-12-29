import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectNotFound } from "@/components/ProjectNotFound";
import { ProjectMedia } from "@/components/ProjectMedia";
import { JsonLd } from "@/components/JsonLd";
import { getProjectBySlug } from "@/lib/projects";
import {
  createBreadcrumbListJsonLd,
  createPageMetadata,
  createProjectSeoTitle,
  createWebPageJsonLd,
  organizationId,
  siteUrl,
  toSearchDescription
} from "@/lib/seo";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

const missingProjectTitle = "Project Not Found | VAM Reality";
const missingProjectDescription = "The requested portfolio project could not be found.";

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return {
      title: { absolute: missingProjectTitle },
      description: missingProjectDescription,
      openGraph: {
        type: "website",
        url: `/work/${slug}`,
        siteName: "VAM Reality",
        title: missingProjectTitle,
        description: missingProjectDescription,
        images: []
      },
      twitter: {
        card: "summary",
        title: missingProjectTitle,
        description: missingProjectDescription,
        images: []
      }
    };
  }

  const title = createProjectSeoTitle(project.title);
  const description = toSearchDescription(
    project.seo_description || project.description
  );

  return createPageMetadata({
    title,
    description,
    path: `/work/${project.slug}`,
    imageUrl: project.cover_url || undefined,
    imageAlt: project.title
  });
}

function MetadataIcon({ type }: { type: "category" | "year" }) {
  return type === "category" ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-5 w-5 shrink-0">
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-5 w-5 shrink-0">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

function toSentenceCase(value: string) {
  if (value !== value.toUpperCase()) return value;

  return value
    .toLowerCase()
    .replace(/(^|[.!?]\s+)([a-z])/g, (_, boundary: string, letter: string) =>
      `${boundary}${letter.toUpperCase()}`
    );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  await connection();
  const { slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const project = await getProjectBySlug(slug);
  if (!project) return <ProjectNotFound />;

  const category = project.display_category || project.category;
  const projectSeoTitle = createProjectSeoTitle(project.title);
  const projectDescription = toSearchDescription(
    project.seo_description || project.description
  );
  const projectUrl = `${siteUrl}/work/${project.slug}`;
  const descriptionParagraphs = project.description
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map(toSentenceCase);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            createWebPageJsonLd({
              path: `/work/${project.slug}`,
              name: projectSeoTitle,
              description: projectDescription
            }),
            createBreadcrumbListJsonLd([
              { name: "Home", path: "/" },
              { name: "Work", path: "/work" },
              { name: project.title, path: `/work/${project.slug}` }
            ]),
            {
              "@type": "CreativeWork",
              "@id": `${projectUrl}#creativework`,
              url: projectUrl,
              name: project.title,
              description: projectDescription,
              image: project.cover_url || undefined,
              dateCreated: String(project.year),
              genre: category,
              creator: {
                "@id": organizationId
              },
              isPartOf: {
                "@id": `${siteUrl}/work#webpage`
              }
            }
          ]
        }}
      />
      <Header />
      <main className="pt-5">
        <section className="container project-detail-container pb-14">
          <Link
            href="/work"
            className="inline-flex min-h-11 items-center gap-4 text-sm font-medium text-blue transition hover:text-[#005ca8]"
          >
            <span aria-hidden="true" className="text-lg leading-none">←</span>
            Back to Work
          </Link>

          <h1 className="mb-6 mt-2 break-words text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.045em] text-navy">
            {project.title}
          </h1>

          <ProjectMedia
            projectTitle={project.title}
            coverUrl={project.cover_url}
            galleryUrls={project.gallery_urls}
            imageFrames={project.image_frames}
            overview={
              <aside className="site-card project-overview-card min-w-0 rounded-[15px] border border-border bg-white p-6 shadow-[0_4px_18px_rgba(11,19,32,0.06)] md:p-8 lg:flex lg:flex-col">
                <h2 className="text-[23px] font-semibold tracking-[-0.025em] text-navy">
                  Project Overview
                </h2>
                {descriptionParagraphs.length > 0 && (
                  <div className="mt-4 space-y-3 text-[15px] leading-[1.7] text-secondary">
                    {descriptionParagraphs.map((paragraph, index) => (
                      <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                    ))}
                  </div>
                )}
                {(category || project.year != null) && (
                  <dl className="mt-5 grid gap-4 border-t border-border pt-5 lg:mt-auto">
                    {category && (
                      <div className="grid grid-cols-[minmax(100px,0.55fr)_minmax(0,1fr)] items-center gap-3 text-sm">
                        <dt className="flex items-center gap-4 text-secondary">
                          <MetadataIcon type="category" />
                          Category
                        </dt>
                        <dd className="break-words font-semibold text-blue">{category}</dd>
                      </div>
                    )}
                    {project.year != null && (
                      <div className="grid grid-cols-[minmax(100px,0.55fr)_minmax(0,1fr)] items-center gap-3 text-sm">
                        <dt className="flex items-center gap-4 text-secondary">
                          <MetadataIcon type="year" />
                          Year
                        </dt>
                        <dd className="break-words font-semibold text-blue">{project.year}</dd>
                      </div>
                    )}
                  </dl>
                )}
              </aside>
            }
          />
        </section>
      </main>
      <Footer />
    </>
  );
}
