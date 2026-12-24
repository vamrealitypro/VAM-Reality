import { createClient } from "@/lib/supabase/server";
import { AdminServicesManager } from "@/components/AdminServicesManager";

export default async function ServicesAdminPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("services").select("*").order("created_at");
  return (
    <AdminServicesManager
      initialServices={(data as never[]) ?? []}
      initialError={Boolean(error)}
      notification={params.saved === "success"
        ? "Service saved."
        : params.saved === "deleted"
          ? "Service deleted."
          : params.error === "schema"
            ? "Service image-frame support is missing in Supabase. Apply supabase/migrations/007_content_image_frames.sql and retry."
            : params.error === "frames"
              ? "The submitted image frame is invalid. Reopen the editor and try again."
              : params.error === "delete"
                ? "The service could not be deleted."
                : params.error
                  ? "The service could not be saved."
                  : ""}
    />
  );
}
