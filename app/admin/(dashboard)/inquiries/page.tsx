import { createClient } from "@/lib/supabase/server";
import { AdminInquiriesManager } from "@/components/AdminInquiriesManager";
import { RefreshRetryButton } from "@/components/RouteRecovery";
import type { Inquiry } from "@/lib/types";

export default async function InquiriesPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [params, supabase] = await Promise.all([searchParams, createClient()]);
  const { data, error } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false });
  if (error) {
    console.error("Failed to load admin inquiries:", error.message);
    return (
      <section className="admin-inquiries-page admin-inquiries-load-error" role="alert">
        <h1>Inquiries could not be loaded</h1>
        <p>Check the database connection and permissions, then retry.</p>
        <RefreshRetryButton label="Retry loading inquiries" />
      </section>
    );
  }
  return (
    <AdminInquiriesManager
      inquiries={(data ?? []) as Inquiry[]}
      notification={
        params.saved === "updated"
          ? "Inquiry status updated."
          : params.saved === "deleted"
            ? "Inquiry deleted."
            : undefined
      }
      error={
        params.error === "update"
          ? "Inquiry status could not be updated. Check access and try again."
          : params.error === "delete"
            ? "Inquiry could not be deleted. Check access and try again."
            : undefined
      }
    />
  );
}
