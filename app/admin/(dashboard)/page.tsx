import { AdminDashboardContent } from "@/components/AdminDashboardContent";
import { sampleProjects } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { Project } from "@/lib/types";

export default async function AdminDashboard() {
  let projects: Project[] = [];
  let inquiryCount = 0;
  let isDemoProjects = false;
  let isDemoInquiries = false;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    projects = sampleProjects;
    inquiryCount = 92;
    isDemoProjects = true;
    isDemoInquiries = true;
  } else {
    const supabase = await createClient();
    const [projectsResult, inquiriesResult] = await Promise.all([
      supabase.from("projects").select("*").order("created_at", { ascending: false }),
      supabase.from("inquiries").select("id", { count: "exact", head: true })
    ]);
    projects = (projectsResult.data as Project[] | null) ?? [];
    inquiryCount = inquiriesResult.count ?? 0;
    if (projectsResult.error || projects.length === 0) {
      projects = sampleProjects;
      isDemoProjects = true;
    }
  }

  return <AdminDashboardContent projects={projects} inquiryCount={inquiryCount} isDemoProjects={isDemoProjects} isDemoInquiries={isDemoInquiries} />;
}
