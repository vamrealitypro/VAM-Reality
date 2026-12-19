import { createClient } from "@/lib/supabase/server";
import { AdminSettingsForm } from "@/components/AdminSettingsForm";

export default async function SettingsPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string; field?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("website_settings").select("*").eq("id", "website").maybeSingle();
  const settings = data ?? {};
  const status = params.saved
    ? "Settings saved."
    : params.error === "json"
      ? `Invalid JSON in ${params.field ?? "advanced field"}. No changes were saved.`
      : params.error === "schema"
        ? "Website settings columns are missing from Supabase. Apply supabase/migrations/003_site_content.sql, then retry."
        : params.error === "permission"
          ? "This account cannot edit website settings. Confirm its public.profiles.role is set to admin in Supabase."
      : params.error
        ? "Settings could not be saved."
        : error
          ? "Website settings could not be loaded. Check the database connection and permissions."
          : "";

  return (
    <AdminSettingsForm
      settings={settings}
      status={status}
      statusType={params.saved ? "success" : params.error || error ? "error" : "none"}
      loadError={Boolean(error)}
    />
  );
}
