import { createPublicClient } from "@/lib/supabase/public";
import { getPublicProjectSlug, getStoredProjectSlug } from "@/lib/project-slugs";
import type { Project } from "@/lib/types";

async function loadPublishedProjects(featuredOnly: boolean): Promise<Project[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error("Supabase is not configured; public projects cannot be loaded.");
    throw new Error("Supabase is not configured for public projects.");
  }

  const supabase = createPublicClient();
  let query = supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("year", { ascending: false });
  if (featuredOnly) query = query.eq("featured", true);
  const { data, error } = await query;
  if (error) {
    console.error("Failed to load public projects from Supabase:", error.message);
    throw new Error("Public projects could not be loaded.");
  }
  return ((data as Project[]) ?? []).map((project) => ({
    ...project,
    slug: getPublicProjectSlug(project.slug)
  }));
}

export async function getPublishedProjects(): Promise<Project[]> {
  return loadPublishedProjects(false);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  const featuredProjects = await loadPublishedProjects(true);
  return featuredProjects.length > 0
    ? featuredProjects
    : loadPublishedProjects(false);
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error("Supabase is not configured; public project details cannot be loaded.");
    throw new Error("Supabase is not configured for public project details.");
  }

  const supabase = createPublicClient();
  const storedSlug = getStoredProjectSlug(slug);
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", storedSlug)
    .eq("status", "published")
    .maybeSingle();
  if (error) {
    console.error(`Failed to load public project "${slug}" from Supabase:`, error.message);
    throw new Error("The requested project could not be loaded.");
  }
  if (!data) return undefined;
  const project = data as Project;
  return {
    ...project,
    slug: getPublicProjectSlug(project.slug)
  };
}
