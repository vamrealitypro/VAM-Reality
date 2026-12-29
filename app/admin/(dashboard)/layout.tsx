import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminBreadcrumbs } from "@/components/AdminBreadcrumbs";
import { AdminSidebar } from "@/components/AdminSidebar";
import "./dashboard.css";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Failed to verify administrator role:", profileError.message);
    redirect("/admin/login?error=permission");
  }
  if (profile?.role !== "admin") redirect("/admin/login?error=permission");
  const { count, error: inquiryError } = await supabase
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");
  if (inquiryError) console.error("Failed to load new inquiry count:", inquiryError.message);
  const metadata = user.user_metadata;
  const metadataName = [metadata?.full_name, metadata?.name, metadata?.display_name]
    .find((value): value is string => typeof value === "string" && value.trim().length > 0)
    ?.trim() ?? "Admin";
  const displayName = metadataName;
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "AD";
  return (
    <div className="admin-shell">
      <AdminSidebar displayName={displayName} email={user.email ?? ""} inquiryCount={count ?? 0} />
      <main className="admin-workspace">
        <header className="admin-topbar">
          <AdminBreadcrumbs />
          <div className="admin-account">
            <Link href="/admin/inquiries" className="admin-notification-link" aria-label={count && count > 0 ? `${count} new inquiries` : "Inquiries"}>
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
              </svg>
              {count && count > 0 ? <span className="admin-notification-count">{count > 99 ? "99+" : count}</span> : null}
            </Link>
            <span className="admin-account-divider" aria-hidden="true" />
            <span className="admin-avatar" aria-label={`Signed in as ${displayName}`} title={user.email ?? undefined}>{initials}</span>
            <span className="admin-account-label">{displayName}</span>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
