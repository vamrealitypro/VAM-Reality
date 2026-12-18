import { createClient } from "@/lib/supabase/server";
import { AdminSettingsForm } from "@/components/AdminSettingsForm";

export default async function SettingsPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string; field?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("website_settings").select("*").eq("id", "website").maybeSingle();
  const settings = data ?? {};

  return (
    <AdminSettingsForm
      settings={settings}
      status={params.saved ? "Settings saved." : params.error === "json" ? `Invalid JSON in ${params.field ?? "advanced field"}. No changes were saved.` : params.error ? "Settings could not be saved." : ""}
      statusType={params.saved ? "success" : params.error ? "error" : "none"}
    />
  );
}
