import { createClient } from "@/lib/supabase/server";
import { homepageProjects, sampleProjects } from "@/lib/data";
import type { Project } from "@/lib/types";

export async function getPublishedProjects(): Promise<Project[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return sampleProjects;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("year", { ascending: false });
  if (error) return sampleProjects;
  return (data as Project[]) ?? sampleProjects;
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return [...homepageProjects, ...sampleProjects].find((project) => project.slug === slug);
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return (data as Project | null) ?? undefined;
}
