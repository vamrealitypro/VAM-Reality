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
      notification={params.saved === "success" ? "Service saved." : params.saved === "deleted" ? "Service deleted." : params.error ? "The service could not be saved." : ""}
    />
  );
}
