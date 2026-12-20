import { createClient } from "@/lib/supabase/server";
import { AdminSettingsForm } from "@/components/AdminSettingsForm";
import { defaultSiteSettings } from "@/lib/site-settings";
import { parseProjectImageFrameMap } from "@/lib/image-framing";

export default async function SettingsPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string; field?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("website_settings").select("*").eq("id", "website").maybeSingle();
  const settings = {
    ...(data ?? {}),
    about_stats: Array.isArray(data?.about_stats) && data.about_stats.length > 0
      ? data.about_stats
      : defaultSiteSettings.about_stats,
    about_features: Array.isArray(data?.about_features) && data.about_features.length > 0
      ? data.about_features
      : defaultSiteSettings.about_features,
    content_image_frames: parseProjectImageFrameMap(data?.content_image_frames)
      ?? defaultSiteSettings.content_image_frames
  };
  const status = params.saved
    ? "Settings saved."
    : params.error === "json"
      ? `Invalid JSON in ${params.field ?? "advanced field"}. No changes were saved.`
      : params.error === "schema"
        ? "Website settings columns are missing from Supabase. Apply supabase/migrations/003_site_content.sql, 006_about_story_image.sql and 007_content_image_frames.sql, then retry."
        : params.error === "frames"
          ? "The submitted image frame is invalid. Reopen the editor and try again."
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
