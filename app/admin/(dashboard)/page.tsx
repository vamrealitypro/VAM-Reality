import { AdminDashboardContent, type AdminDashboardProject } from "@/components/AdminDashboardContent";
import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboard() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return (
      <AdminDashboardContent
        projects={[]}
        inquiryCount={0}
        inquiryDates={[]}
        asOf={new Date().toISOString()}
        displayName="Admin"
        loadError="Supabase is not fully configured. Set the project URL and anon key to load live dashboard data."
      />
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const metadata = user?.user_metadata;
  const displayName = [metadata?.full_name, metadata?.name, metadata?.display_name]
    .find((value): value is string => typeof value === "string" && value.trim().length > 0)
    ?.trim() ?? "Admin";
  const asOf = new Date();
  const yearAgo = new Date(Date.UTC(asOf.getUTCFullYear(), asOf.getUTCMonth() - 11, 1));
  const [projectsResult, inquiryCountResult, inquiryDatesResult] = await Promise.all([
    supabase
      .from("projects")
      .select("id,title,slug,category,client,year,cover_url,status,updated_at,created_at")
      .order("created_at", { ascending: false }),
    supabase.from("inquiries").select("id", { count: "exact", head: true }),
    supabase
      .from("inquiries")
      .select("created_at")
      .gte("created_at", yearAgo.toISOString())
      .order("created_at", { ascending: true })
  ]);
  const errors = [projectsResult.error, inquiryCountResult.error, inquiryDatesResult.error]
    .filter((error) => error !== null)
    .map((error) => error.message);

  if (errors.length > 0) {
    return (
      <AdminDashboardContent
        projects={[]}
        inquiryCount={0}
        inquiryDates={[]}
        asOf={asOf.toISOString()}
        displayName={displayName}
        loadError={`Unable to load live dashboard data: ${errors.join("; ")}`}
      />
    );
  }

  return (
    <AdminDashboardContent
      projects={(projectsResult.data ?? []) as AdminDashboardProject[]}
      inquiryCount={inquiryCountResult.count ?? 0}
      inquiryDates={(inquiryDatesResult.data ?? []).map((inquiry) => inquiry.created_at)}
      asOf={asOf.toISOString()}
      displayName={displayName}
    />
  );
}
