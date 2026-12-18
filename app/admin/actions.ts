"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  return supabase;
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/admin/login?error=invalid");
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function saveProject(formData: FormData) {
  const supabase = await requireUser();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "draft");
  const payload = {
    title: String(formData.get("title") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim(),
    category: String(formData.get("category") ?? ""),
    client: String(formData.get("client") ?? "").trim(),
    year: Number(formData.get("year") ?? new Date().getFullYear()),
    description: String(formData.get("description") ?? "").trim(),
    cover_url: String(formData.get("cover_url") ?? "").trim(),
    gallery_urls: String(formData.get("gallery_urls") ?? "")
      .split("\n")
      .map((url) => url.trim())
      .filter(Boolean),
    video_url: String(formData.get("video_url") ?? "").trim() || null,
    featured: formData.get("featured") === "on",
    status,
    seo_title: String(formData.get("seo_title") ?? "").trim() || null,
    seo_description: String(formData.get("seo_description") ?? "").trim() || null
  };

  if (!payload.title || !payload.slug || !payload.category) {
    redirect(`/admin/projects/${id || "new"}?error=required`);
  }

  const query = id
    ? supabase.from("projects").update(payload).eq("id", id)
    : supabase.from("projects").insert(payload);
  const { error } = await query;
  if (error) redirect(`/admin/projects/${id || "new"}?error=save`);
  revalidatePath("/admin");
  revalidatePath("/work");
  redirect("/admin/projects");
}

export async function deleteProject(formData: FormData) {
  const supabase = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/projects?error=delete");
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) redirect("/admin/projects?error=delete");
  revalidatePath("/admin");
  revalidatePath("/work");
  redirect("/admin/projects");
}

export async function updateInquiry(formData: FormData) {
  const supabase = await requireUser();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "read");
  await supabase.from("inquiries").update({ status }).eq("id", id);
  revalidatePath("/admin/inquiries");
  redirect("/admin/inquiries");
}

export async function saveService(formData: FormData) {
  const supabase = await requireUser();
  const id = String(formData.get("id") ?? "");
  const payload = {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    capabilities: String(formData.get("capabilities") ?? "")
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean),
    image_url: String(formData.get("image_url") ?? "").trim()
  };
  const query = id
    ? supabase.from("services").update(payload).eq("id", id)
    : supabase.from("services").insert(payload);
  const { error } = await query;
  if (error) redirect("/admin/services?error=save");
  revalidatePath("/admin/services");
  revalidatePath("/services");
  redirect("/admin/services");
}

export async function saveSettings(formData: FormData) {
  const supabase = await requireUser();
  const payload = {
    id: "website",
    logo_text: String(formData.get("logo_text") ?? "VAM"),
    company_name: String(formData.get("company_name") ?? "VAM"),
    contact_email: String(formData.get("contact_email") ?? ""),
    contact_phone: String(formData.get("contact_phone") ?? ""),
    hero_headline: String(formData.get("hero_headline") ?? ""),
    hero_image_url: String(formData.get("hero_image_url") ?? ""),
    social_links: {
      instagram: String(formData.get("instagram") ?? ""),
      linkedin: String(formData.get("linkedin") ?? "")
    },
    seo_title: String(formData.get("seo_title") ?? ""),
    seo_description: String(formData.get("seo_description") ?? "")
  };
  const { error } = await supabase.from("website_settings").upsert(payload);
  if (error) redirect("/admin/settings?error=save");
  revalidatePath("/");
  redirect("/admin/settings?saved=1");
}
