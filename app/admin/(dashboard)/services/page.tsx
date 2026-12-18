import { createClient } from "@/lib/supabase/server";
import { saveService } from "@/app/admin/actions";

export default async function ServicesAdminPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("services").select("*").order("created_at");
  const services = data ?? [];
  return (
    <div>
      <h1 className="text-3xl font-semibold">Services</h1>
      <div className="mt-8 grid gap-5">
        {services.map((service) => (
          <form key={service.id} action={saveService} className="grid gap-4 rounded-[14px] border border-border bg-white p-6 md:grid-cols-2">
            <input type="hidden" name="id" value={service.id} />
            <label className="grid gap-2 text-sm font-medium">Title<input name="title" defaultValue={service.title} className="rounded-lg border border-border px-4 py-3" /></label>
            <label className="grid gap-2 text-sm font-medium">Image URL<input name="image_url" defaultValue={service.image_url} className="rounded-lg border border-border px-4 py-3" /></label>
            <label className="grid gap-2 text-sm font-medium md:col-span-2">Description<textarea name="description" defaultValue={service.description} rows={3} className="rounded-lg border border-border px-4 py-3" /></label>
            <label className="grid gap-2 text-sm font-medium md:col-span-2">Capabilities (one per line)<textarea name="capabilities" defaultValue={(service.capabilities ?? []).join("\n")} rows={4} className="rounded-lg border border-border px-4 py-3" /></label>
            <button type="submit" className="w-fit rounded-[12px] bg-blue px-5 py-3 text-sm font-semibold text-white">Save service</button>
          </form>
        ))}
        {services.length === 0 && <p className="rounded-[14px] border border-border bg-white p-8 text-sm text-secondary">No services configured. Add service records in Supabase.</p>}
      </div>
    </div>
  );
}
