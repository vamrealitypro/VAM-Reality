import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const [projects, inquiries] = await Promise.all([
    supabase.from("projects").select("id,status,title,created_at").order("created_at", { ascending: false }),
    supabase.from("inquiries").select("id,status,created_at").order("created_at", { ascending: false })
  ]);
  const rows = projects.data ?? [];
  const inquiryRows = inquiries.data ?? [];
  const metrics = [
    ["Total projects", rows.length],
    ["Published", rows.filter((row) => row.status === "published").length],
    ["Drafts", rows.filter((row) => row.status === "draft").length],
    ["New inquiries", inquiryRows.filter((row) => row.status === "new").length]
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">Admin</p><h1 className="mt-2 text-3xl font-semibold">Dashboard</h1></div>
        <Link href="/admin/projects/new" className="rounded-[12px] bg-blue px-5 py-3 text-sm font-semibold text-white">Quick Add Project</Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value]) => (
          <article key={String(label)} className="rounded-[14px] border border-border bg-white p-5">
            <p className="text-sm text-secondary">{label}</p><p className="mt-3 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </div>
      <section className="mt-8 rounded-[14px] border border-border bg-white p-6">
        <h2 className="text-xl font-semibold">Recent projects</h2>
        <div className="mt-5 grid gap-3">
          {rows.slice(0, 5).map((row) => (
            <Link key={row.id} href={`/admin/projects/${row.id}`} className="flex items-center justify-between rounded-lg border border-border p-4 text-sm">
              <span className="font-medium">{row.title}</span><span className="text-secondary">{row.status}</span>
            </Link>
          ))}
          {rows.length === 0 && <p className="text-sm text-secondary">No projects yet.</p>}
        </div>
      </section>
    </div>
  );
}
