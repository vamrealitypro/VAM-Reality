import { createClient } from "@/lib/supabase/server";
import { saveSettings } from "@/app/admin/actions";

export default async function SettingsPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("website_settings").select("*").eq("id", "website").maybeSingle();
  const settings = data ?? {};
  const social = settings.social_links ?? {};
  return (
    <div>
      <h1 className="text-3xl font-semibold">Website Settings</h1>
      {params.saved && <p className="mt-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">Settings saved.</p>}
      {params.error && <p className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">Settings could not be saved.</p>}
      <form action={saveSettings} className="mt-8 grid gap-5 rounded-[14px] border border-border bg-white p-6 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium">Logo text<input name="logo_text" defaultValue={settings.logo_text ?? "VAM"} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium">Company name<input name="company_name" defaultValue={settings.company_name ?? "VAM"} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium">Contact email<input type="email" name="contact_email" defaultValue={settings.contact_email ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium">Contact phone<input name="contact_phone" defaultValue={settings.contact_phone ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium md:col-span-2">Homepage headline<input name="hero_headline" defaultValue={settings.hero_headline ?? "Crafting Digital Memories"} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium md:col-span-2">Homepage hero image URL<input name="hero_image_url" defaultValue={settings.hero_image_url ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium">Instagram<input name="instagram" defaultValue={social.instagram ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium">LinkedIn<input name="linkedin" defaultValue={social.linkedin ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium md:col-span-2">SEO title<input name="seo_title" defaultValue={settings.seo_title ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
        <label className="grid gap-2 text-sm font-medium md:col-span-2">SEO description<textarea name="seo_description" rows={3} defaultValue={settings.seo_description ?? ""} className="rounded-lg border border-border px-4 py-3" /></label>
        <button type="submit" className="w-fit rounded-[12px] bg-blue px-5 py-3 text-sm font-semibold text-white">Save Settings</button>
      </form>
    </div>
  );
}
