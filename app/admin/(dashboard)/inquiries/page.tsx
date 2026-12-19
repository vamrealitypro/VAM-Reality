import { createClient } from "@/lib/supabase/server";
import { updateInquiry } from "@/app/admin/actions";
import { RefreshRetryButton } from "@/components/RouteRecovery";

export default async function InquiriesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false });
  if (error) {
    console.error("Failed to load admin inquiries:", error.message);
    return (
      <section className="rounded-[14px] border border-red-200 bg-white p-6" role="alert">
        <h1 className="text-2xl font-semibold">Inquiries could not be loaded</h1>
        <p className="mt-2 text-sm text-secondary">Check the database connection and permissions, then retry.</p>
        <div className="mt-4"><RefreshRetryButton label="Retry loading inquiries" /></div>
      </section>
    );
  }
  const inquiries = data ?? [];
  return (
    <div>
      <h1 className="text-3xl font-semibold">Inquiries</h1>
      <div className="mt-8 grid gap-4">
        {inquiries.map((inquiry) => (
          <article key={inquiry.id} className="rounded-[14px] border border-border bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div><h2 className="font-semibold">{inquiry.name}</h2><p className="text-sm text-secondary">{inquiry.email} · {inquiry.company || "No company"}</p></div>
              <form action={updateInquiry} className="flex gap-2">
                <input type="hidden" name="id" value={inquiry.id} />
                <select name="status" defaultValue={inquiry.status} className="rounded-lg border border-border px-3 py-2 text-sm">
                  <option>new</option><option>read</option><option>contacted</option><option>closed</option>
                </select>
                <button type="submit" className="rounded-lg bg-blue px-4 py-2 text-sm font-semibold text-white">Update</button>
              </form>
            </div>
            <p className="mt-5 text-sm leading-6 text-secondary">{inquiry.brief}</p>
          </article>
        ))}
        {inquiries.length === 0 && <p className="rounded-[14px] border border-border bg-white p-8 text-sm text-secondary">No inquiries yet.</p>}
      </div>
    </div>
  );
}
