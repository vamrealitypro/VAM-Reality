"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  parseProjectImageFrame,
  parseProjectImageFrameMap,
  parseProjectImageFrames
} from "@/lib/image-framing";
import { createClient } from "@/lib/supabase/server";
import {
  consumeAdminLoginAttempt,
  resetAdminLoginAttempt
} from "@/lib/admin-login-rate-limit";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (error) {
    console.error("Failed to verify administrator role:", error.message);
    redirect("/admin/login?error=permission");
  }
  if (profile?.role !== "admin") redirect("/admin/login?error=permission");
  return supabase;
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/admin/login?error=invalid");

  const canAttempt = await consumeAdminLoginAttempt(email);
  if (!canAttempt) redirect("/admin/login?error=too-many");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/admin/login?error=invalid");
  await resetAdminLoginAttempt(email);
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function setUserRole(formData: FormData) {
  const supabase = await requireAdmin();
  const userId = String(formData.get("user_id") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();

  if (!userId || (role !== "user" && role !== "admin")) {
    redirect("/admin/users?error=invalid");
  }

  const { error } = await supabase.rpc("set_user_role", {
    target_user_id: userId,
    target_role: role
  });
  if (error) {
    console.error("Failed to assign user role:", {
      code: error.code,
      message: error.message
    });
    if (error.code === "42501") {
      redirect("/admin/users?error=permission");
    }
    if (/final administrator/i.test(error.message)) {
      redirect("/admin/users?error=last-admin");
    }
    redirect("/admin/users?error=save");
  }

  revalidatePath("/admin/users");
  redirect("/admin/users?saved=role");
}

export async function saveProject(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "draft");
  const galleryUrls = String(formData.get("gallery_urls") ?? "")
    .split("\n")
    .map((url) => url.trim())
    .filter(Boolean);
  let submittedFrames: unknown;
  try {
    submittedFrames = JSON.parse(String(formData.get("image_frames") ?? ""));
  } catch {
    redirect(`/admin/projects/${id || "new"}?error=frames`);
  }
  const imageFrames = parseProjectImageFrames(submittedFrames, galleryUrls.length);
  if (!imageFrames) redirect(`/admin/projects/${id || "new"}?error=frames`);
  const payload = {
    title: String(formData.get("title") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim(),
    category: String(formData.get("category") ?? ""),
    client: String(formData.get("client") ?? "").trim(),
    year: Number(formData.get("year") ?? new Date().getFullYear()),
    description: String(formData.get("description") ?? "").trim(),
    cover_url: String(formData.get("cover_url") ?? "").trim(),
    gallery_urls: galleryUrls,
    image_frames: imageFrames,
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
  if (error) {
    console.error("Failed to save project:", { code: error.code, message: error.message });
    if (error.code === "PGRST204" || error.code === "42703") {
      redirect(`/admin/projects/${id || "new"}?error=schema`);
    }
    if (error.code === "42501") redirect(`/admin/projects/${id || "new"}?error=permission`);
    redirect(`/admin/projects/${id || "new"}?error=save`);
  }
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/work");
  revalidatePath(`/work/${payload.slug}`);
  redirect(`/admin/projects?saved=${status}`);
}

export async function saveProjectImageFrames(
  projectId: string,
  coverUrl: string,
  galleryUrls: string[],
  submittedFrames: unknown
): Promise<{ error?: string }> {
  const supabase = await requireAdmin();
  if (
    typeof projectId !== "string" ||
    !projectId ||
    typeof coverUrl !== "string" ||
    !Array.isArray(galleryUrls) ||
    !galleryUrls.every((url) => typeof url === "string")
  ) {
    return { error: "Project image settings are invalid. Reopen the frame editor and try again." };
  }
  const imageFrames = parseProjectImageFrames(submittedFrames, galleryUrls.length);
  if (!imageFrames) {
    return { error: "Project image settings are invalid. Reopen the frame editor and try again." };
  }

  const { data, error } = await supabase
    .from("projects")
    .update({
      cover_url: coverUrl,
      gallery_urls: galleryUrls,
      image_frames: imageFrames
    })
    .eq("id", projectId)
    .select("slug")
    .maybeSingle();

  if (error) {
    console.error("Failed to save project image frames:", { code: error.code, message: error.message });
    return {
      error: error.code === "PGRST204" || error.code === "42703"
        ? "Project image-frame support is missing in Supabase. Apply migration 005_project_image_frames.sql and retry."
        : "Project image settings could not be saved. Please try again."
    };
  }
  if (!data) return { error: "The project could not be found. Refresh the page and try again." };

  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath(`/work/${data.slug}`);
  revalidatePath(`/admin/projects/${projectId}`);
  return {};
}

export async function deleteProject(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/projects?error=delete");
  const { data, error } = await supabase.from("projects").delete().eq("id", id).select("id").maybeSingle();
  if (error || !data) {
    if (error) console.error("Failed to delete project:", { code: error.code, message: error.message });
    redirect("/admin/projects?error=delete");
  }
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/work");
  redirect("/admin/projects");
}

export async function updateInquiry(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const allowedStatuses = new Set(["new", "read", "contacted", "closed"]);
  if (!id || !allowedStatuses.has(status)) redirect("/admin/inquiries?error=update");
  const { data, error } = await supabase
    .from("inquiries")
    .update({ status })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("Failed to update inquiry:", { code: error.code, message: error.message });
    redirect("/admin/inquiries?error=update");
  }
  revalidatePath("/admin/inquiries");
  redirect("/admin/inquiries?saved=updated");
}

export async function deleteInquiry(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/admin/inquiries?error=delete");

  const { data, error } = await supabase
    .from("inquiries")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("Failed to delete inquiry:", { code: error.code, message: error.message });
    redirect("/admin/inquiries?error=delete");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  redirect("/admin/inquiries?saved=deleted");
}

export async function saveService(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  let submittedFrame: unknown;
  try {
    submittedFrame = JSON.parse(String(formData.get("image_frame") ?? "null"));
  } catch {
    redirect("/admin/services?error=frames");
  }
  const imageFrame = submittedFrame === null ? null : parseProjectImageFrame(submittedFrame);
  if (submittedFrame !== null && !imageFrame) redirect("/admin/services?error=frames");
  const payload = {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    capabilities: String(formData.get("capabilities") ?? "")
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean),
    image_url: String(formData.get("image_url") ?? "").trim(),
    image_frame: imageFrame
  };
  const query = id
    ? supabase.from("services").update(payload).eq("id", id)
    : supabase.from("services").insert(payload);
  const { error } = await query;
  if (error) {
    console.error("Failed to save service:", { code: error.code, message: error.message });
    if (error.code === "PGRST204" || error.code === "42703") {
      redirect("/admin/services?error=schema");
    }
    redirect("/admin/services?error=save");
  }
  revalidatePath("/");
  revalidatePath("/admin/services");
  revalidatePath("/services");
  redirect("/admin/services?saved=success");
}

export async function deleteService(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/services?error=delete");
  const { data, error } = await supabase.from("services").delete().eq("id", id).select("id").maybeSingle();
  if (error || !data) {
    if (error) console.error("Failed to delete service:", { code: error.code, message: error.message });
    redirect("/admin/services?error=delete");
  }
  revalidatePath("/");
  revalidatePath("/admin/services");
  revalidatePath("/services");
  redirect("/admin/services?saved=deleted");
}

export async function saveSettings(formData: FormData) {
  const supabase = await requireAdmin();
  const parseJson = (value: FormDataEntryValue | null, field: string) => {
    const raw = String(value ?? "");
    if (!raw.trim()) redirect(`/admin/settings?error=json&field=${encodeURIComponent(field)}`);
    try {
      return JSON.parse(raw);
    } catch {
      redirect(`/admin/settings?error=json&field=${encodeURIComponent(field)}`);
    }
  };
  const contentImageFrames = parseProjectImageFrameMap(
    parseJson(formData.get("content_image_frames"), "content_image_frames")
  );
  if (!contentImageFrames) redirect("/admin/settings?error=frames");
  const aboutFeatures = parseJson(formData.get("about_features"), "about_features");
  if (
    !Array.isArray(aboutFeatures) ||
    aboutFeatures.some((feature) =>
      feature &&
      typeof feature === "object" &&
      "image_frame" in feature &&
      feature.image_frame !== null &&
      !parseProjectImageFrame(feature.image_frame)
    )
  ) {
    redirect("/admin/settings?error=frames");
  }
  const normalizedAboutFeatures = aboutFeatures.map((feature) => {
    if (!feature || typeof feature !== "object") return feature;
    const record = feature as Record<string, unknown>;
    return {
      ...record,
      image_frame: record.image_frame === null || record.image_frame === undefined
        ? null
        : parseProjectImageFrame(record.image_frame)
    };
  });
  const payload = {
    id: "website",
    logo_text: String(formData.get("logo_text") ?? "VAM"),
    company_name: String(formData.get("company_name") ?? "VAM"),
    contact_email: String(formData.get("contact_email") ?? ""),
    contact_phone: String(formData.get("contact_phone") ?? ""),
    booking_email: String(formData.get("booking_email") ?? ""),
    address_line1: String(formData.get("address_line1") ?? ""),
    address_line2: String(formData.get("address_line2") ?? ""),
    country: String(formData.get("country") ?? ""),
    hours_days: String(formData.get("hours_days") ?? ""),
    hours_time: String(formData.get("hours_time") ?? ""),
    footer_text: String(formData.get("footer_text") ?? ""),
    hero_eyebrow: String(formData.get("hero_eyebrow") ?? ""),
    hero_headline: String(formData.get("hero_headline") ?? ""),
    hero_description: String(formData.get("hero_description") ?? ""),
    hero_image_url: String(formData.get("hero_image_url") ?? ""),
    hero_cta_text: String(formData.get("hero_cta_text") ?? ""),
    hero_cta_url: String(formData.get("hero_cta_url") ?? ""),
    work_eyebrow: String(formData.get("work_eyebrow") ?? ""),
    work_title: String(formData.get("work_title") ?? ""),
    work_description: String(formData.get("work_description") ?? ""),
    work_image_url: String(formData.get("work_image_url") ?? ""),
    services_eyebrow: String(formData.get("services_eyebrow") ?? ""),
    services_title: String(formData.get("services_title") ?? ""),
    services_description: String(formData.get("services_description") ?? ""),
    services_image_url: String(formData.get("services_image_url") ?? ""),
    services_section_title: String(formData.get("services_section_title") ?? ""),
    services_section_description: String(formData.get("services_section_description") ?? ""),
    about_eyebrow: String(formData.get("about_eyebrow") ?? ""),
    about_title: String(formData.get("about_title") ?? ""),
    about_description: String(formData.get("about_description") ?? ""),
    about_image_url: String(formData.get("about_image_url") ?? ""),
    about_story_image_url: String(formData.get("about_story_image_url") ?? ""),
    about_story_title: String(formData.get("about_story_title") ?? ""),
    about_story_body: String(formData.get("about_story_body") ?? ""),
    about_stats: parseJson(formData.get("about_stats"), "about_stats"),
    about_features: normalizedAboutFeatures,
    content_image_frames: contentImageFrames,
    contact_eyebrow: String(formData.get("contact_eyebrow") ?? ""),
    contact_title: String(formData.get("contact_title") ?? ""),
    contact_description: String(formData.get("contact_description") ?? ""),
    contact_image_url: String(formData.get("contact_image_url") ?? ""),
    navigation_labels: parseJson(formData.get("navigation_labels"), "navigation_labels"),
    social_links: {
      instagram: String(formData.get("instagram") ?? ""),
      linkedin: String(formData.get("linkedin") ?? ""),
      x: String(formData.get("x") ?? "")
    },
    seo_title: String(formData.get("seo_title") ?? ""),
    seo_description: String(formData.get("seo_description") ?? "")
  };
  const { error } = await supabase.from("website_settings").upsert(payload);
  if (error) {
    console.error("Failed to save website settings:", { code: error.code, message: error.message });
    if (error.code === "42501") redirect("/admin/settings?error=permission");
    if (error.code === "PGRST204" || error.code === "42703") {
      redirect("/admin/settings?error=schema");
    }
    redirect("/admin/settings?error=save");
  }
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/services");
  revalidatePath("/about");
  revalidatePath("/contact");
  redirect("/admin/settings?saved=1");
}
