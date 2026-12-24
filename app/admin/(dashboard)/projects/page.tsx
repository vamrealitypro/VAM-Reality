import { createClient } from "@/lib/supabase/server";
import { AdminProjectsManager } from "@/components/AdminProjectsManager";
import { RefreshRetryButton } from "@/components/RouteRecovery";
import type { Project } from "@/lib/types";

export default async function ProjectsAdminPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [params, supabase] = await Promise.all([searchParams, createClient()]);
  const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
  if (error) {
    console.error("Failed to load admin projects:", error.message);
    return (
      <div className="admin-projects-page">
        <section className="admin-projects-empty" role="alert">
          <h1>Projects could not be loaded</h1>
          <p>Check the database connection and permissions, then reload this page.</p>
          <RefreshRetryButton label="Retry loading projects" />
        </section>
      </div>
    );
  }

  const notification = params.saved === "published"
    ? "Project published."
    : params.saved === "draft"
      ? "Draft saved."
      : params.error === "delete"
        ? "The project could not be deleted."
        : "";

  return <AdminProjectsManager projects={(data ?? []) as Project[]} notification={notification} />;
}
